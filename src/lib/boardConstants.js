import { ArrowDownToLine, ArrowUpFromLine, GitCompare } from 'lucide-react';

export const MEMBERS = [
  { id: 'nanthicha', name: 'Nanthicha Yada', initial: 'N', bg: 'bg-[#FFD765]' },
  { id: 'nichapa', name: 'Nichapa Somsiri', initial: 'C', bg: 'bg-[#6BF56B]' },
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

export const EMPTY_DEPENDENCIES = {
  blockedBy: [],
  blocks: [],
  related: [],
};

export const DEPENDENCY_TYPES = [
  {
    key: 'blockedBy',
    label: 'ต้องทำก่อน',
    desc: 'การ์ดที่ต้องเสร็จก่อนเริ่มงานนี้',
    icon: ArrowDownToLine,
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    key: 'blocks',
    label: 'ทำต่อจากนี้',
    desc: 'การ์ดที่ต้องรอให้งานนี้เสร็จก่อน',
    icon: ArrowUpFromLine,
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    key: 'related',
    label: 'ทำพร้อมกัน / เกี่ยวข้อง',
    desc: 'งานย่อยหรือหัวข้อที่เชื่อมโยงกัน',
    icon: GitCompare,
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
];

export const countDependencies = (deps) =>
  (deps?.blockedBy?.length || 0) +
  (deps?.blocks?.length || 0) +
  (deps?.related?.length || 0);