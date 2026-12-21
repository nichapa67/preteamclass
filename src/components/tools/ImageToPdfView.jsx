import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { jsPDF } from 'jspdf';
import { convertDocxToImages, convertPptxToImages } from '../../lib/officeToImages';
import {
  PlusCircle,
  RotateCcw,
  RotateCw,
  Trash2,
  ChevronDown,
  ZoomIn,
  Copy,
  Plus,
  Check,
  FileText,
  ImagePlus,
  FilePlus2,
  X,
  Download,
  GripVertical,
  Loader2,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

const PAPER_SIZES = [
  { key: 'A4', label: 'A4 (210 × 297 มม.)', aspectPortrait: 'aspect-[1/1.414]', aspectLandscape: 'aspect-[1.414/1]' },
  { key: 'A5', label: 'A5 (148 × 210 มม.)', aspectPortrait: 'aspect-[1/1.414]', aspectLandscape: 'aspect-[1.414/1]' },
  { key: 'Letter', label: 'Letter (216 × 279 มม.)', aspectPortrait: 'aspect-[1/1.294]', aspectLandscape: 'aspect-[1.294/1]' },
];

const ORIENTATIONS = [
  { key: 'portrait', label: 'แนวตั้ง' },
  { key: 'landscape', label: 'แนวนอน' },
];

// อ่านไฟล์รูปภาพเป็น Data URL
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// หมุนและแปลงรูปภาพผ่าน Canvas เพื่อให้ได้ภาพที่ตรงมุมและรองรับ PNG/JPG/WebP
function renderRotatedImage(src, rotation = 0) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const normalized = ((rotation % 360) + 360) % 360;
      const rad = (normalized * Math.PI) / 180;
      const isSwapped = normalized === 90 || normalized === 270;

      const w = isSwapped ? img.height : img.width;
      const h = isSwapped ? img.width : img.height;

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // เติมพื้นหลังสีขาวเพื่อไม่ให้ภาพพื้นใส (PNG) กลายเป็นพื้นดำใน JPEG
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      ctx.translate(w / 2, h / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', 0.92),
        width: w,
        height: h,
      });
    };
    img.onerror = reject;
    img.src = src;
  });
}

export default function ImageToPdfView({ onDone, onBack }) {
  const fileInputRef = useRef(null);
  const insertIndexRef = useRef(null);
  const nextIdRef = useRef(1);

  const [pages, setPages] = useState([]); // { id, type: 'image'|'blank', name, src, rotation, selected }
  const [paperSize, setPaperSize] = useState('A4');
  const [orientation, setOrientation] = useState('portrait');
  const [openMenu, setOpenMenu] = useState(null); // 'add' | 'size' | 'orient' | null
  const [insertPopupIdx, setInsertPopupIdx] = useState(null);

  // Drag & drop สลับหน้า และลากไฟล์จากเครื่อง
  const [dragPageId, setDragPageId] = useState(null);
  const [dragOverPageId, setDragOverPageId] = useState(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  // Preview Modal & Export Modal
  const [previewPage, setPreviewPage] = useState(null);
  const [showNameModal, setShowNameModal] = useState(false);
  const [fileName, setFileName] = useState('homework');
  const [downloadCopy, setDownloadCopy] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [isImporting, setIsImporting] = useState(false);

  // Popup แจ้งเตือนแทน alert()
  const [notice, setNotice] = useState(null); // { type: 'success' | 'warning', title, message, items?: string[] }
  const showNotice = (payload) => setNotice(payload);

  // ปิดเมนู dropdown เมื่อคลิกพื้นที่ว่าง
  useEffect(() => {
    const closeMenus = () => {
      setOpenMenu(null);
      setInsertPopupIdx(null);
    };
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const selectedPages = pages.filter((p) => p.selected);
  const selectedCount = selectedPages.length;
  const isAllSelected = pages.length > 0 && selectedCount === pages.length;

  const currentPaper = PAPER_SIZES.find((s) => s.key === paperSize) || PAPER_SIZES[0];
  const cardAspectClass =
    orientation === 'portrait' ? currentPaper.aspectPortrait : currentPaper.aspectLandscape;

  // เปิดหน้าต่างเลือกไฟล์รูป / เอกสาร
  const triggerImageUpload = (insertAt = null) => {
    insertIndexRef.current = insertAt;
    fileInputRef.current?.click();
  };

  const addImageFiles = async (fileList, insertAt = null) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setIsImporting(true);
    try {
      const newPages = [];
      const unsupportedNames = [];

      for (const file of files) {
        const lowerName = file.name.toLowerCase();

        if (file.type.startsWith('image/')) {
          const src = await readFileAsDataUrl(file);
          nextIdRef.current += 1;
          newPages.push({
            id: `pg-${nextIdRef.current}`,
            type: 'image',
            name: file.name,
            src,
            rotation: 0,
            selected: false,
          });
        } else if (lowerName.endsWith('.docx')) {
          const converted = await convertDocxToImages(file);
          for (const item of converted) {
            nextIdRef.current += 1;
            newPages.push({
              id: `pg-${nextIdRef.current}`,
              type: 'image',
              name: item.name,
              src: item.src,
              rotation: 0,
              selected: false,
            });
          }
        } else if (lowerName.endsWith('.pptx')) {
          const converted = await convertPptxToImages(file);
          for (const item of converted) {
            nextIdRef.current += 1;
            newPages.push({
              id: `pg-${nextIdRef.current}`,
              type: 'image',
              name: item.name,
              src: item.src,
              rotation: 0,
              selected: false,
            });
          }
        } else {
          unsupportedNames.push(file.name);
        }
      }

      if (newPages.length > 0) {
        setPages((prev) => {
          if (insertAt === null || insertAt < 0 || insertAt > prev.length) {
            return [...prev, ...newPages];
          }
          const next = [...prev];
          next.splice(insertAt, 0, ...newPages);
          return next;
        });
      }

      if (unsupportedNames.length > 0) {
        showNotice({
          type: 'warning',
          title: newPages.length > 0 ? 'ข้ามบางไฟล์ที่ไม่รองรับ' : 'ไม่รองรับไฟล์ที่เลือก',
          message: 'รองรับเฉพาะไฟล์รูปภาพ, .docx และ .pptx เท่านั้น ไฟล์ต่อไปนี้ถูกข้าม:',
          items: unsupportedNames,
        });
      }
    } catch (err) {
      console.error('Import file failed:', err);
      showNotice({
        type: 'warning',
        title: 'ไม่สามารถอ่านไฟล์เอกสารนี้ได้',
        message: 'กรุณาตรวจสอบว่าเป็นไฟล์ .docx หรือ .pptx ที่สมบูรณ์และไม่ติดรหัสผ่าน',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileInputChange = async (e) => {
    await addImageFiles(e.target.files, insertIndexRef.current);
    insertIndexRef.current = null;
    e.target.value = '';
  };

  const addBlankPage = (insertAt = null) => {
    nextIdRef.current += 1;
    const blank = {
      id: `pg-${nextIdRef.current}`,
      type: 'blank',
      name: 'หน้าว่าง',
      src: null,
      rotation: 0,
      selected: false,
    };

    setPages((prev) => {
      if (insertAt === null || insertAt < 0 || insertAt > prev.length) {
        return [...prev, blank];
      }
      const next = [...prev];
      next.splice(insertAt, 0, blank);
      return next;
    });
  };

  // จัดการการเลือก
  const toggleSelectAll = () => {
    const nextVal = !isAllSelected;
    setPages((prev) => prev.map((p) => ({ ...p, selected: nextVal })));
  };

  const toggleSelectPage = (id) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p)));
  };

  // หมุน / คัดลอก / ลบ
  const rotateSelected = (delta) => {
    setPages((prev) =>
      prev.map((p) => (p.selected ? { ...p, rotation: p.rotation + delta } : p))
    );
  };

  const deleteSelected = () => {
    setPages((prev) => prev.filter((p) => !p.selected));
  };

  const rotatePage = (id, delta) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: p.rotation + delta } : p))
    );
  };

  const duplicatePage = (id) => {
    setPages((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx === -1) return prev;
      nextIdRef.current += 1;
      const copy = {
        ...prev[idx],
        id: `pg-${nextIdRef.current}`,
        selected: false,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const deletePage = (id) => {
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  // ลากสลับตำแหน่งหน้า
  const handlePageDrop = (e, targetId) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragPageId && dragPageId !== targetId) {
      setPages((prev) => {
        const fromIdx = prev.findIndex((p) => p.id === dragPageId);
        const toIdx = prev.findIndex((p) => p.id === targetId);
        if (fromIdx === -1 || toIdx === -1) return prev;
        const next = [...prev];
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return next;
      });
    }
    setDragPageId(null);
    setDragOverPageId(null);
  };

  // ลากไฟล์รูปภาพ / เอกสารจากเครื่องมาวางในพื้นที่งาน
  const handleWorkspaceDragOver = (e) => {
    if (dragPageId) return;
    if (e.dataTransfer.types?.includes('Files')) {
      e.preventDefault();
      setIsDraggingFiles(true);
    }
  };

  const handleWorkspaceDrop = async (e) => {
    if (dragPageId) return;
    e.preventDefault();
    setIsDraggingFiles(false);
    if (e.dataTransfer.files?.length > 0) {
      await addImageFiles(e.dataTransfer.files);
    }
  };

  // สร้างไฟล์ PDF จริงด้วย jsPDF
  const handleConfirmExport = async () => {
    if (selectedPages.length === 0 || isExporting) return;
    const cleanName = (fileName.trim() || 'document').replace(/\.pdf$/i, '');
    setIsExporting(true);

    try {
      const doc = new jsPDF({
        orientation: orientation === 'portrait' ? 'p' : 'l',
        unit: 'mm',
        format: paperSize.toLowerCase(),
      });

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 10;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;

      for (let i = 0; i < selectedPages.length; i += 1) {
        if (i > 0) doc.addPage();
        const page = selectedPages[i];

        if (page.type === 'image' && page.src) {
          const { dataUrl, width, height } = await renderRotatedImage(page.src, page.rotation);
          const ratio = Math.min(maxW / width, maxH / height);
          const drawW = width * ratio;
          const drawH = height * ratio;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;

          doc.addImage(dataUrl, 'JPEG', x, y, drawW, drawH);
        }
      }

      const pdfBlob = doc.output('blob');
      const pdfFile = new File([pdfBlob], `${cleanName}.pdf`, { type: 'application/pdf' });

      if (downloadCopy) {
        doc.save(`${cleanName}.pdf`);
      }

      setShowNameModal(false);
      onDone?.(cleanName, pdfFile);
    } catch (err) {
      console.error('Export PDF failed:', err);
      showNotice({
        type: 'warning',
        title: 'สร้างไฟล์ PDF ไม่สำเร็จ',
        message: 'เกิดข้อผิดพลาดระหว่างสร้างไฟล์ PDF กรุณาลองใหม่อีกครั้ง',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full h-full min-h-dvh bg-[#F8FBFF] flex flex-col font-sans select-none relative">
      {/* INPUT ซ่อนสำหรับเลือกไฟล์รูป / docx / pptx */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.docx,.pptx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        multiple
        hidden
        onChange={handleFileInputChange}
      />

      {/* TOP TOOLBAR */}
      <div className="min-h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 py-2.5 flex flex-row items-center justify-between gap-1.5 sm:gap-2.5 shrink-0 z-20">
        {/* ฝั่งซ้าย: ย้อนกลับ + เพิ่มหน้า + หมุน/ลบ เฉพาะจอใหญ่ + ขนาดกระดาษ + แนวตั้ง/แนวนอน */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl hover:bg-slate-100 text-slate-700 hover:text-slate-900 flex items-center justify-center transition cursor-pointer shrink-0"
              title="ย้อนกลับ"
              aria-label="ย้อนกลับ"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}

          {/* ปุ่มเพิ่มรูป / docx / pptx / หน้าว่าง */}
          <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'add' ? null : 'add')}
              className="h-9 px-2.5 sm:px-3 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-700 text-xs sm:text-sm font-semibold flex items-center gap-1 sm:gap-1.5 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">เพิ่มหน้า</span>
              <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-70" />
            </button>

            {openMenu === 'add' && (
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-1.5 z-40 border border-slate-200/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    triggerImageUpload();
                  }}
                  className="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2.5 cursor-pointer transition"
                >
                  <ImagePlus className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>เพิ่มรูปภาพ / docx / pptx</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    addBlankPage();
                  }}
                  className="w-full text-left px-3.5 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2.5 cursor-pointer transition"
                >
                  <FilePlus2 className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>เพิ่มหน้าว่าง</span>
                </button>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-slate-200 mx-0.5 hidden sm:block shrink-0" />

          {/* ปุ่มหมุนและถังขยะ ซ่อนบนมือถือ แสดงเฉพาะจอใหญ่ */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={() => rotateSelected(-90)}
              title="หมุนซ้าย 90°"
              aria-label="หมุนซ้าย"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:text-slate-300 disabled:bg-slate-50/50 disabled:cursor-not-allowed flex items-center justify-center transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={() => rotateSelected(90)}
              title="หมุนขวา 90°"
              aria-label="หมุนขวา"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:text-slate-300 disabled:bg-slate-50/50 disabled:cursor-not-allowed flex items-center justify-center transition cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={deleteSelected}
              title="ลบหน้าที่เลือก"
              aria-label="ลบหน้าที่เลือก"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-600 disabled:text-slate-300 disabled:bg-slate-50/50 disabled:hover:border-slate-200 disabled:cursor-not-allowed flex items-center justify-center transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="w-px h-6 bg-slate-200 mx-0.5 hidden sm:block shrink-0" />

          {/* เลือกขนาดกระดาษ (A4) */}
          <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'size' ? null : 'size')}
              className="h-9 px-2 sm:px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1 sm:gap-2 whitespace-nowrap transition cursor-pointer"
            >
              <span>{paperSize}</span>
              <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
            </button>

            {openMenu === 'size' && (
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl py-1.5 z-40 border border-slate-200/80 overflow-hidden">
                {PAPER_SIZES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setPaperSize(s.key);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs sm:text-sm flex items-center justify-between cursor-pointer transition ${
                      paperSize === s.key
                        ? 'bg-blue-50 text-blue-600 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s.label}</span>
                    {paperSize === s.key && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* เลือกแนวตั้ง / แนวนอน */}
          <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'orient' ? null : 'orient')}
              className="h-9 px-2 sm:px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 flex items-center gap-1 sm:gap-2 whitespace-nowrap transition cursor-pointer"
            >
              <span>{orientation === 'portrait' ? 'แนวตั้ง' : 'แนวนอน'}</span>
              <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
            </button>

            {openMenu === 'orient' && (
              <div className="absolute left-0 mt-2 w-36 bg-white rounded-xl shadow-xl py-1.5 z-40 border border-slate-200/80 overflow-hidden">
                {ORIENTATIONS.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={() => {
                      setOrientation(o.key);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs sm:text-sm flex items-center justify-between cursor-pointer transition ${
                      orientation === o.key
                        ? 'bg-blue-50 text-blue-600 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{o.label}</span>
                    {orientation === o.key && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ฝั่งขวา: ปุ่มเสร็จสิ้น */}
        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={() => setShowNameModal(true)}
          title={selectedCount === 0 ? 'กรุณาติ๊กเลือกหน้าที่ต้องการอย่างน้อย 1 หน้า' : ''}
          className="h-9 px-2.5 sm:px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed rounded-xl text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer transition shadow-xs shadow-blue-600/20 shrink-0"
        >
          <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>เสร็จสิ้น ({selectedCount} หน้า)</span>
        </button>
      </div>

      {/* พื้นที่จัดการเอกสาร */}
      <div
        className="flex-1 p-4 sm:p-6 overflow-y-auto"
        onDragOver={handleWorkspaceDragOver}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={handleWorkspaceDrop}
      >
        <div
          className={`w-full min-h-[calc(100vh-112px)] bg-white border rounded-2xl p-5 sm:p-7 shadow-2xs transition ${
            isDraggingFiles
              ? 'border-blue-500 ring-4 ring-blue-500/15 bg-blue-50/30'
              : 'border-slate-200/80'
          }`}
        >
          {/* แถบเลือกทั้งหมด + สถานะ */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <label className="flex items-center gap-2.5 cursor-pointer w-fit select-none">
              <input
                type="checkbox"
                checked={isAllSelected}
                disabled={pages.length === 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded accent-blue-600 cursor-pointer disabled:cursor-not-allowed"
              />
              <span className="text-sm font-bold text-slate-800">เลือกทั้งหมด</span>
              {selectedCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold">
                  เลือกอยู่ {selectedCount} หน้า
                </span>
              )}
            </label>

            <p className="text-xs text-slate-400 m-0">
              ลากการ์ดเพื่อสลับลำดับหน้า หรือลากไฟล์รูปภาพ, docx, pptx มาวางในกรอบนี้ได้ทันที
            </p>
          </div>

          {/* กรณียังไม่มีหน้าเอกสาร */}
          {pages.length === 0 ? (
            <div className="py-16 sm:py-24 flex flex-col items-center justify-center text-center">
              <div
                onClick={() => triggerImageUpload()}
                className="w-full max-w-md border-2 border-dashed border-blue-200 hover:border-blue-400 bg-blue-50/30 hover:bg-blue-50/60 rounded-2xl p-8 sm:p-10 flex flex-col items-center gap-3 cursor-pointer transition"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-100/80 text-blue-600 flex items-center justify-center">
                  <ImagePlus className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 m-0">
                    เพิ่มรูปภาพ / docx / pptx
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0 leading-relaxed">
                    คลิกเพื่อเลือกไฟล์ หรือลากไฟล์
                    <br />
                    (JPG, PNG, WebP, docx, pptx)
                    <br />
                    มาวางที่นี่
                  </p>
                </div>
                <div className="flex items-stretch sm:items-center justify-center gap-2 mt-2">
                  <span className="min-h-10 sm:h-9 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs shadow-blue-600/20">
                    <Plus className="w-4 h-4 shrink-0" />
                    <span>เลือกไฟล์</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addBlankPage();
                    }}
                    className="min-h-10 sm:h-9 px-4 py-1.5 sm:py-0 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold leading-tight text-center flex items-center justify-center cursor-pointer transition"
                  >
                    <span>
                      เริ่มด้วย
                      <br className="sm:hidden" />
                      หน้าว่าง
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ตารางการ์ดเอกสาร: บนมือถือเรียงแนวตั้ง บนจอใหญ่เรียงแนวนอน */
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-center gap-y-3 sm:gap-y-6 sm:gap-x-2 mt-6">
              {pages.map((page, index) => (
                <div
                  key={page.id}
                  className="flex flex-col sm:flex-row items-center gap-3 sm:gap-2 w-full sm:w-auto"
                >
                  {/* การ์ด 1 หน้า */}
                  <div
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      setDragPageId(page.id);
                    }}
                    onDragEnd={() => {
                      setDragPageId(null);
                      setDragOverPageId(null);
                    }}
                    onDragOver={(e) => {
                      if (!dragPageId) return;
                      e.preventDefault();
                      setDragOverPageId(page.id);
                    }}
                    onDrop={(e) => handlePageDrop(e, page.id)}
                    className={`group p-3 rounded-2xl border transition-all flex flex-col ${
                      orientation === 'portrait' ? 'w-56 sm:w-52' : 'w-64'
                    } ${
                      page.selected
                        ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/20'
                        : 'bg-slate-50/70 border-slate-200/80 hover:border-blue-300'
                    } ${dragPageId === page.id ? 'opacity-40 scale-95' : ''} ${
                      dragPageId && dragOverPageId === page.id && dragPageId !== page.id
                        ? 'ring-2 ring-blue-500'
                        : ''
                    }`}
                  >
                    {/* แถบบนของการ์ด: Checkbox + เลขหน้า + แถบคำสั่งเร็ว */}
                    <div className="flex items-center justify-between gap-1 mb-2.5 min-h-[26px]">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 cursor-grab active:cursor-grabbing shrink-0" />
                        <input
                          type="checkbox"
                          checked={page.selected}
                          onChange={() => toggleSelectPage(page.id)}
                          className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
                        />
                        <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap shrink-0">
                          หน้า {index + 1}
                        </span>
                      </div>

                      <div
                        className={`flex items-center gap-0.5 bg-white border border-slate-200/80 rounded-lg px-1 py-0.5 shadow-2xs shrink-0 transition ${
                          page.selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {page.type === 'image' && (
                          <button
                            type="button"
                            onClick={() => setPreviewPage(page)}
                            title="ดูภาพขนาดเต็ม"
                            className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => rotatePage(page.id, 90)}
                          title="หมุนขวา 90°"
                          className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicatePage(page.id)}
                          title="ทำซ้ำหน้านี้"
                          className="p-1 text-slate-500 hover:text-blue-600 rounded cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePage(page.id)}
                          title="ลบหน้านี้"
                          className="p-1 text-slate-500 hover:text-rose-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* กรอบหน้ากระดาษ */}
                    <div
                      onClick={() => toggleSelectPage(page.id)}
                      className={`w-full ${cardAspectClass} bg-white rounded-xl shadow-xs border border-slate-200/80 overflow-hidden flex items-center justify-center p-2 cursor-pointer`}
                    >
                      {page.type === 'image' && page.src ? (
                        <img
                          src={page.src}
                          alt={page.name}
                          style={{ transform: `rotate(${page.rotation}deg)` }}
                          className="max-w-full max-h-full object-contain transition-transform duration-200 pointer-events-none"
                        />
                      ) : (
                        <span className="text-xs font-medium text-slate-300">หน้าว่าง</span>
                      )}
                    </div>

                    {/* ชื่อไฟล์ด้านล่าง */}
                    <div className="mt-2.5 flex justify-center">
                      <span
                        title={page.name}
                        className={`max-w-full truncate text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          page.type === 'image'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {page.name}
                      </span>
                    </div>
                  </div>

                  {/* ปุ่ม + แทรกหน้าระหว่างการ์ด */}
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setInsertPopupIdx(insertPopupIdx === index ? null : index)
                      }
                      title="แทรกหน้าตรงนี้"
                      className="w-7 h-7 rounded-full bg-blue-100 hover:bg-blue-600 text-blue-600 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>

                    {insertPopupIdx === index && (
                      <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-white rounded-xl shadow-xl py-1.5 z-30 border border-slate-200/80 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            setInsertPopupIdx(null);
                            triggerImageUpload(index + 1);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>แทรกรูป / docx / pptx</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInsertPopupIdx(null);
                            addBlankPage(index + 1);
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 flex items-center gap-2 cursor-pointer"
                        >
                          <FilePlus2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>แทรกหน้าว่าง</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* การ์ดเพิ่มไฟล์ต่อท้าย */}
              <button
                type="button"
                onClick={() => triggerImageUpload()}
                className={`p-3 rounded-2xl border border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/30 hover:bg-blue-50/70 flex flex-col items-center justify-center text-blue-600 gap-2.5 cursor-pointer transition ${
                  orientation === 'portrait' ? 'w-56 sm:w-52' : 'w-64'
                }`}
              >
                <div
                  className={`w-full ${cardAspectClass} flex flex-col items-center justify-center gap-2.5`}
                >
                  <div className="w-11 h-11 rounded-2xl bg-white border border-blue-100 flex items-center justify-center shadow-2xs">
                    <ImagePlus className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-blue-700 m-0">เพิ่มไฟล์ / รูปภาพ</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 m-0">รูปภาพ, docx, pptx</p>
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ซูมดูภาพขนาดเต็ม */}
      {previewPage &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setPreviewPage(null)}
          >
            <div
              className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {previewPage.name}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPage(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition"
                  aria-label="ปิด"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 bg-slate-50 flex items-center justify-center overflow-auto max-h-[78vh]">
                <img
                  src={previewPage.src}
                  alt={previewPage.name}
                  style={{ transform: `rotate(${previewPage.rotation}deg)` }}
                  className="max-w-full max-h-[68vh] object-contain rounded-lg shadow-sm"
                />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* EXPORT / NAME PDF MODAL */}
      {showNameModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => !isExporting && setShowNameModal(false)}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 m-0">ตั้งชื่อไฟล์ PDF</h3>
                    <p className="text-xs text-slate-500 mt-0.5 m-0">
                      ขนาด {paperSize} • {orientation === 'portrait' ? 'แนวตั้ง' : 'แนวนอน'} •{' '}
                      {selectedCount} หน้า
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setShowNameModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ชื่อไฟล์
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      autoFocus
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleConfirmExport()}
                      placeholder="เช่น homework"
                      className="w-full h-11 pl-3.5 pr-12 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 font-medium outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition select-text"
                    />
                    <span className="absolute right-3.5 text-xs font-semibold text-slate-400">
                      .pdf
                    </span>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={downloadCopy}
                    onChange={(e) => setDownloadCopy(e.target.checked)}
                    className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    ดาวน์โหลดไฟล์ .pdf ลงเครื่องด้วยทันที
                  </span>
                </label>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setShowNameModal(false)}
                  className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={isExporting || !fileName.trim()}
                  onClick={handleConfirmExport}
                  className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold flex items-center gap-2 transition cursor-pointer shadow-xs shadow-blue-600/20"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>กำลังสร้าง PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>แปลงและบันทึก</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* สถานะกำลังแปลงไฟล์เอกสาร */}
      {isImporting &&
        createPortal(
          <div className="fixed inset-0 z-[110] bg-slate-900/30 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 px-6 py-4 flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
              <span className="text-sm font-semibold text-slate-800">
                กำลังแปลงไฟล์เอกสารเป็นหน้า...
              </span>
            </div>
          </div>,
          document.body
        )}

      {/* NOTICE POPUP MODAL */}
      {notice &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setNotice(null)}
          >
            <div
              className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 space-y-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mx-auto ${
                    notice.type === 'success'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {notice.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 text-center m-0">
                    {notice.title}
                  </h3>
                  <p className="text-left text-sm text-slate-500 mt-1.5 m-0 leading-relaxed">
                    {notice.message}
                  </p>
                </div>

                {notice.items?.length > 0 && (
                  <ul className="text-left text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 m-0 list-disc list-inside max-h-36 overflow-y-auto">
                    {notice.items.map((item, idx) => (
                      <li key={`${item}-${idx}`} className="font-medium break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex justify-center">
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className={`h-9 px-6 rounded-xl text-white text-sm font-semibold shadow-xs transition cursor-pointer ${
                    notice.type === 'success'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                  }`}
                >
                  ตกลง
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}