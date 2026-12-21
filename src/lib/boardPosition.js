// คำนวณลำดับ (position) ของการ์ดแบบเลขทศนิยม: แทรกระหว่างการ์ดได้โดยไม่ต้องเขียนทุกแถวใหม่
export const STEP = 1000;

// ตำแหน่งท้ายลิสต์
export function nextPosition(cards) {
  if (!cards.length) return STEP;
  return Math.max(...cards.map((c) => c.position ?? 0)) + STEP;
}

// ตำแหน่งที่จะวางไว้ก่อนbeforeCardId (ถ้าไม่ระบุหรือหาไม่เจอ = ท้ายลิสต์)
// cards ต้องเรียงตาม position และไม่รวมการ์ดที่กำลังย้าย
export function positionBefore(cards, beforeCardId) {
  const idx = beforeCardId ? cards.findIndex((c) => c.id === beforeCardId) : -1;
  if (idx === -1) return nextPosition(cards);
  const next = cards[idx].position ?? 0;
  if (idx === 0) return next - STEP;
  const prev = cards[idx - 1].position ?? 0;
  return (prev + next) / 2;
}