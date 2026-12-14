import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Filter, RotateCcw } from 'lucide-react';
import {
  THAI_MONTHS,
  toBuddhistYear,
  toKey,
  buildMonthGrid,
  addMonths,
} from '../../lib/Date';
import { MEMBERS } from '../../lib/boardConstants';

const WEEK_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const checkboxClass =
  'w-4 h-4 rounded border-slate-300 accent-blue-600 cursor-pointer shrink-0';

const DEFAULT_FILTERS = { members: [], priorities: [], dueDate: '' };

export default function FilterPanel({ filters = DEFAULT_FILTERS, onClose, onChange }) {
  const today = new Date();
  const todayKey = toKey(today);

  const initialBase = filters.dueDate
    ? new Date(`${filters.dueDate}T00:00:00`)
    : today;

  const [view, setView] = useState({
    year: initialBase.getFullYear(),
    month: initialBase.getMonth(),
  });

  const cells = buildMonthGrid(view.year, view.month);

  const update = (patch) => onChange?.({ ...filters, ...patch });

  const toggleMember = (id) => {
    const exists = filters.members.includes(id);
    const next = exists
      ? filters.members.filter((m) => m !== id)
      : [...filters.members, id];
    update({ members: next });
  };

  const togglePriority = (key) => {
    const exists = filters.priorities.includes(key);
    const next = exists
      ? filters.priorities.filter((p) => p !== key)
      : [...filters.priorities, key];
    update({ priorities: next });
  };

  const selectDate = (key) => {
    const nextDate = filters.dueDate === key ? '' : key;
    update({ dueDate: nextDate });
  };

  const resetFilters = () => {
    onChange?.({ members: [], priorities: [], dueDate: '' });
  };

  const goMonth = (delta) => setView((v) => addMonths(v.year, v.month, delta));

  return (
    <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-32px)] max-h-[calc(100vh-120px)] overflow-y-auto bg-white shadow-xl z-50 border border-slate-200/80 rounded-2xl">
      {/* HEADER */}
      <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Filter className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-slate-900 font-bold text-sm m-0">ตัวกรอง</h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={resetFilters}
            title="ล้างตัวกรอง"
            aria-label="ล้างตัวกรอง"
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
            aria-label="ปิด"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* สมาชิก */}
        <div>
          <span className="text-slate-700 font-bold text-xs block mb-2">สมาชิก</span>
          <div className="space-y-1.5">
            {MEMBERS.map((m) => (
              <label
                key={m.id}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer transition"
              >
                <input
                  type="checkbox"
                  className={checkboxClass}
                  checked={filters.members.includes(m.id)}
                  onChange={() => toggleMember(m.id)}
                />
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 shrink-0 ${m.bg}`}
                >
                  {m.initial}
                </div>
                <span className="text-xs font-medium text-slate-800">{m.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* ความสำคัญ */}
        <div>
          <span className="text-slate-700 font-bold text-xs block mb-2">ความสำคัญ</span>
          <div className="space-y-1.5">
            <label className="flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  className={checkboxClass}
                  checked={filters.priorities.includes('urgent')}
                  onChange={() => togglePriority('urgent')}
                />
                <span className="text-xs font-medium text-slate-800">งานด่วน</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-rose-500" />
            </label>

            <label className="flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  className={checkboxClass}
                  checked={filters.priorities.includes('normal')}
                  onChange={() => togglePriority('normal')}
                />
                <span className="text-xs font-medium text-slate-800">งานไม่ด่วน</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            </label>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* วันครบกำหนด + ปฏิทินย่อย */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-700 font-bold text-xs">วันครบกำหนด</span>
            {filters.dueDate && (
              <button
                type="button"
                onClick={() => update({ dueDate: '' })}
                className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
              >
                ล้างวันที่
              </button>
            )}
          </div>
          <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800 pl-1">
                {THAI_MONTHS[view.month]} {toBuddhistYear(view.year)}
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => goMonth(-1)}
                  className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded-lg cursor-pointer transition"
                  aria-label="เดือนก่อนหน้า"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => goMonth(1)}
                  className="w-6 h-6 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded-lg cursor-pointer transition"
                  aria-label="เดือนถัดไป"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-[9px] font-bold text-slate-400 mb-1">
              {WEEK_HEADERS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-0.5 text-center text-[11px]">
              {cells.map(({ date, current }) => {
                const key = toKey(date);
                const isSelected = key === filters.dueDate;
                const isToday = key === todayKey;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!current}
                    onClick={() => selectDate(key)}
                    className={`h-6 rounded-lg flex items-center justify-center font-medium transition ${
                      current
                        ? 'text-slate-700 cursor-pointer hover:bg-white'
                        : 'text-slate-300 cursor-default'
                    } ${
                      isToday && !isSelected ? 'bg-blue-50 !text-blue-600 font-bold' : ''
                    } ${
                      isSelected ? '!bg-blue-600 !text-white font-bold shadow-2xs' : ''
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}