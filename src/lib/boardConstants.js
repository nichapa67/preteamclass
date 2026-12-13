export const MEMBERS = [
  { id: 'natchaya', name: 'Natchaya Yada', initial: 'N', bg: 'bg-[#FFD765]' },
  { id: 'chayaporn', name: 'Chayaporn Somsiri', initial: 'C', bg: 'bg-[#6BF56B]' },
];

export const PRIORITIES = {
  urgent: 'งานด่วน',
  normal: 'งานไม่ด่วน',
};

// แปลง 2026-07-23 เป็น 23/07/69 (พ.ศ. 2 หลักท้าย)
export function formatDueDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${String(Number(y) + 543).slice(-2)}`;
}