import JSZip from 'jszip';

const FONT_FAMILY = 'sans-serif';

// แบ่งคำภาษาไทย/อังกฤษสำหรับตัดบรรทัดบน Canvas
function segmentText(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return text.split(/(\s+)/);
}

function wrapLines(ctx, text, maxWidth) {
  const words = segmentText(text);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current + word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current.trimEnd());
      current = word.trimStart();
    }
  }
  if (current) lines.push(current.trimEnd());
  return lines.length > 0 ? lines : [''];
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function guessMime(path) {
  const ext = path.split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'image/png';
  if (ext === 'gif') return 'image/gif';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

async function loadZipImage(zip, zipPath) {
  const file = zip.file(zipPath);
  if (!file) return null;
  const base64 = await file.async('base64');
  return loadImage(`data:${guessMime(zipPath)};base64,${base64}`);
}

function parseXml(xmlText) {
  return new DOMParser().parseFromString(xmlText, 'application/xml');
}

function getRelMap(relsXmlText) {
  const map = new Map();
  if (!relsXmlText) return map;
  const doc = parseXml(relsXmlText);
  const rels = doc.getElementsByTagName('Relationship');
  for (let i = 0; i < rels.length; i += 1) {
    const id = rels[i].getAttribute('Id');
    const target = rels[i].getAttribute('Target');
    if (id && target) map.set(id, target);
  }
  return map;
}

/**
 * แปลงไฟล์ .docx เป็นภาพทีละหน้า (สัดส่วน A4)
 */
export async function convertDocxToImages(file) {
  const zip = await JSZip.loadAsync(file);
  const docXmlText = await zip.file('word/document.xml')?.async('string');
  if (!docXmlText) throw new Error('ไม่พบเนื้อหาในไฟล์ docx');

  const relsXmlText = await zip.file('word/_rels/document.xml.rels')?.async('string');
  const relMap = getRelMap(relsXmlText);
  const xmlDoc = parseXml(docXmlText);

  const W = 1240;
  const H = 1754;
  const MARGIN_X = 96;
  const MARGIN_Y = 100;
  const MAX_W = W - MARGIN_X * 2;
  const MAX_Y = H - MARGIN_Y;

  const pages = [];
  let canvas = null;
  let ctx = null;
  let cursorY = MARGIN_Y;

  const startNewPage = () => {
    if (canvas) {
      pages.push({
        name: `${file.name} (หน้า ${pages.length + 1})`,
        src: canvas.toDataURL('image/jpeg', 0.92),
      });
    }
    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'top';
    cursorY = MARGIN_Y;
  };

  startNewPage();

  const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));

  for (const p of paragraphs) {
    // 1) รูปภาพที่ฝังอยู่ในย่อหน้า
    const blips = Array.from(p.getElementsByTagNameNS('*', 'blip'));
    for (const blip of blips) {
      const rId =
        blip.getAttribute('r:embed') ||
        blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed');
      const target = rId ? relMap.get(rId) : null;
      if (!target) continue;

      const cleanTarget = target.replace(/^\/+/, '');
      const zipPath = cleanTarget.startsWith('word/') ? cleanTarget : `word/${cleanTarget}`;
      const img = await loadZipImage(zip, zipPath).catch(() => null);
      if (!img) continue;

      const ratio = Math.min(MAX_W / img.width, 620 / img.height, 1);
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;

      if (cursorY + drawH > MAX_Y) startNewPage();
      ctx.drawImage(img, MARGIN_X + (MAX_W - drawW) / 2, cursorY, drawW, drawH);
      cursorY += drawH + 24;
    }

    // 2) ข้อความในย่อหน้า
    const textNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
    const text = textNodes.map((n) => n.textContent || '').join('');
    if (!text.trim()) {
      cursorY += 18;
      continue;
    }

    const styleNode = p.getElementsByTagNameNS('*', 'pStyle')[0];
    const styleVal = styleNode?.getAttribute('w:val') || styleNode?.getAttribute('val') || '';
    const isHeading = /heading|title/i.test(styleVal);
    const isBold = isHeading || p.getElementsByTagNameNS('*', 'b').length > 0;

    const fontSize = isHeading ? 36 : 26;
    const lineHeight = isHeading ? 50 : 40;
    ctx.font = `${isBold ? '700' : '400'} ${fontSize}px ${FONT_FAMILY}`;
    ctx.fillStyle = isHeading ? '#0F172A' : '#1E293B';

    const lines = wrapLines(ctx, text, MAX_W);
    for (const line of lines) {
      if (cursorY + lineHeight > MAX_Y) startNewPage();
      ctx.fillText(line, MARGIN_X, cursorY);
      cursorY += lineHeight;
    }
    cursorY += isHeading ? 16 : 10;
  }

  if (canvas) {
    pages.push({
      name: `${file.name} (หน้า ${pages.length + 1})`,
      src: canvas.toDataURL('image/jpeg', 0.92),
    });
  }

  return pages;
}

/**
 * แปลงไฟล์ .pptx เป็นภาพทีละสไลด์ (สัดส่วน 16:9)
 */
export async function convertPptxToImages(file) {
  const zip = await JSZip.loadAsync(file);

  const slidePaths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml/)?.[1] || 0);
      return na - nb;
    });

  if (slidePaths.length === 0) throw new Error('ไม่พบสไลด์ในไฟล์ pptx');

  const W = 1280;
  const H = 720;
  const MARGIN_X = 72;
  const MARGIN_Y = 64;
  const pages = [];

  for (let i = 0; i < slidePaths.length; i += 1) {
    const slidePath = slidePaths[i];
    const slideFileName = slidePath.split('/').pop();
    const slideXmlText = await zip.file(slidePath).async('string');
    const relsXmlText = await zip.file(`ppt/slides/_rels/${slideFileName}.rels`)?.async('string');
    const relMap = getRelMap(relsXmlText);
    const xmlDoc = parseXml(slideXmlText);

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // พื้นหลังสไลด์
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2563EB';
    ctx.fillRect(0, 0, W, 8);
    ctx.textBaseline = 'top';

    // ดึงรูปภาพในสไลด์
    const slideImages = [];
    const blips = Array.from(xmlDoc.getElementsByTagNameNS('*', 'blip'));
    for (const blip of blips) {
      const rId =
        blip.getAttribute('r:embed') ||
        blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed');
      const target = rId ? relMap.get(rId) : null;
      if (!target) continue;

      const zipPath = target.startsWith('../')
        ? `ppt/${target.replace(/^\.\.\//, '')}`
        : `ppt/slides/${target}`;
      const img = await loadZipImage(zip, zipPath).catch(() => null);
      if (img) slideImages.push(img);
    }

    // แยกหัวข้อกับเนื้อหาในสไลด์
    let titleText = '';
    const bodyLines = [];
    const shapes = Array.from(xmlDoc.getElementsByTagNameNS('*', 'sp'));

    for (const sp of shapes) {
      const ph = sp.getElementsByTagNameNS('*', 'ph')[0];
      const phType = ph?.getAttribute('type') || '';
      const isTitle = phType === 'title' || phType === 'ctrTitle';

      const paras = Array.from(sp.getElementsByTagNameNS('*', 'p'));
      for (const p of paras) {
        const text = Array.from(p.getElementsByTagNameNS('*', 't'))
          .map((t) => t.textContent || '')
          .join('')
          .trim();
        if (!text) continue;
        if (isTitle && !titleText) titleText = text;
        else bodyLines.push(text);
      }
    }

    let cursorY = MARGIN_Y;
    const hasImages = slideImages.length > 0;
    const textMaxW = hasImages && bodyLines.length > 0 ? W * 0.52 : W - MARGIN_X * 2;

    // วาดหัวข้อสไลด์
    if (titleText) {
      ctx.font = `700 40px ${FONT_FAMILY}`;
      ctx.fillStyle = '#0F172A';
      const lines = wrapLines(ctx, titleText, W - MARGIN_X * 2);
      for (const line of lines.slice(0, 2)) {
        ctx.fillText(line, MARGIN_X, cursorY);
        cursorY += 52;
      }
      cursorY += 16;
    }

    // วาดเนื้อหา
    if (bodyLines.length > 0) {
      ctx.font = `400 24px ${FONT_FAMILY}`;
      ctx.fillStyle = '#334155';
      for (const item of bodyLines) {
        const wrapped = wrapLines(ctx, `• ${item}`, textMaxW);
        for (const line of wrapped) {
          if (cursorY > H - 80) break;
          ctx.fillText(line, MARGIN_X, cursorY);
          cursorY += 36;
        }
        cursorY += 6;
      }
    }

    // วาดรูปภาพ (ถ้ามีเนื้อหาจะวางฝั่งขวา ถ้ามีแต่รูปจะวางเต็มกลางสไลด์)
    if (hasImages) {
      const img = slideImages[0];
      const boxX = bodyLines.length > 0 ? MARGIN_X + textMaxW + 32 : MARGIN_X;
      const boxY = titleText ? MARGIN_Y + 76 : MARGIN_Y;
      const boxW = W - boxX - MARGIN_X;
      const boxH = H - boxY - 64;

      const ratio = Math.min(boxW / img.width, boxH / img.height, 1);
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;
      ctx.drawImage(
        img,
        boxX + (boxW - drawW) / 2,
        boxY + (boxH - drawH) / 2,
        drawW,
        drawH
      );
    }

    // เลขสไลด์มุมขวาล่าง
    ctx.font = `600 18px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(`${i + 1} / ${slidePaths.length}`, W - 96, H - 40);

    pages.push({
      name: `${file.name} (สไลด์ ${i + 1})`,
      src: canvas.toDataURL('image/jpeg', 0.92),
    });
  }

  return pages;
}