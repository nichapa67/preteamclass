import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import {
  THAI_MONTHS,
  THAI_MONTHS_SHORT,
  toBuddhistYear,
  toKey,
  buildMonthGrid,
  addMonths,
} from '../../lib/Date';

const WEEKDAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'];
const WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

// สร้างตัวอย่างงานในเดือนปัจจุบัน (เปิดมาเห็นทันที) + งานวันที่ 23/07/2569
function buildDefaultTasks(baseDate) {
  const shiftKey = (days) => {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
    return toKey(d);
  };

  return {
    [shiftKey(-2)]: [
      { id: 101, title: 'Computer Network Lab 3', priority: 'done', time: 'ส่งแล้ว' },
    ],
    [shiftKey(0)]: [
      { id: 102, title: 'ส่งแบบร่าง UI/UX', priority: 'urgent', time: '23:59' },
      { id: 103, title: 'อัปเดตบอร์ดงานกลุ่ม', priority: 'normal', time: '18:00' },
    ],
    [shiftKey(2)]: [
      { id: 104, title: 'ประชุมกลุ่ม Software Testing', priority: 'normal', time: '14:00' },
    ],
    [shiftKey(5)]: [
      { id: 105, title: 'ส่งรายงาน ER Diagram', priority: 'urgent', time: '23:59' },
    ],
    '2026-07-23': [
      { id: 1, title: 'Software Testing', priority: 'urgent', time: '23:59' },
    ],
  };
}

const TASK_STYLES = {
  urgent: 'bg-rose-50 text-rose-700 border-rose-200/80 hover:bg-rose-100/80',
  normal: 'bg-blue-50 text-blue-700 border-blue-200/80 hover:bg-blue-100/80',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/80',
};

const DOT_STYLES = {
  urgent: 'bg-rose-500',
  normal: 'bg-blue-500',
  done: 'bg-emerald-500',
};

export default function CalendarView({ tasks }) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toKey(today);

  const resolvedTasks = useMemo(
    () => tasks ?? buildDefaultTasks(today),
    [tasks, today]
  );

  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const cells = buildMonthGrid(view.year, view.month);

  const goMonth = (delta) => setView((v) => addMonths(v.year, v.month, delta));
  const goToday = () => {
    setView({ year: today.getFullYear(), month: today.getMonth() });
    setSelectedKey(todayKey);
  };

  const isViewingToday =
    view.year === today.getFullYear() && view.month === today.getMonth();

  return (
    <div className="flex-1 min-h-0 bg-[#F8FBFF] flex flex-col p-3 sm:p-5 overflow-hidden">
      <div className="w-full max-w-6xl mx-auto flex-1 min-h-0 flex flex-col gap-3">
        {/* HEADER: เดือน / ปี (พ.ศ.) + ปุ่มเลื่อนเดือน */}
        <div className="bg-white border border-slate-200/80 rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight m-0">
              {THAI_MONTHS[view.month]} {toBuddhistYear(view.year)}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!isViewingToday && (
              <button
                type="button"
                onClick={goToday}
                className="h-9 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs sm:text-sm font-semibold cursor-pointer transition"
              >
                วันนี้
              </button>
            )}

            <div className="flex items-center bg-slate-50 border border-slate-200/80 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => goMonth(-1)}
                className="w-8 h-8 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer transition"
                aria-label="เดือนก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goMonth(1)}
                className="w-8 h-8 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer transition"
                aria-label="เดือนถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* กรอบตารางปฏิทิน */}
        <div className="flex-1 min-h-0 bg-white border border-slate-200/80 rounded-2xl shadow-2xs flex flex-col overflow-hidden">
          {/* แถบชื่อวันในสัปดาห์ */}
          <div className="grid grid-cols-7 border-b border-slate-200/80 bg-slate-50/70 shrink-0">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className={`py-2.5 text-center text-xs font-bold ${
                  idx === 0 || idx === 6 ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                <span className="hidden sm:inline">{day}</span>
                <span className="sm:hidden">{WEEKDAYS_SHORT[idx]}</span>
              </div>
            ))}
          </div>

          {/* ช่องวันที่ (เลื่อนในกรอบได้) */}
          <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin]">
            <div className="grid grid-cols-7 min-h-full">
              {cells.map(({ date, current }) => {
                const key = toKey(date);
                const dayNum = date.getDate();
                const isSelected = key === selectedKey;
                const isToday = key === todayKey;
                const dayTasks = resolvedTasks[key];

                const label =
                  dayNum === 1 ? `1 ${THAI_MONTHS_SHORT[date.getMonth()]}` : dayNum;

                return (
                  <div
                    key={key}
                    onClick={() => setSelectedKey(key)}
                    className={`min-h-[96px] sm:min-h-[112px] border-r border-b border-slate-100 p-1.5 sm:p-2 flex flex-col cursor-pointer transition ${
                      !current ? 'bg-slate-50/40' : 'bg-white'
                    } ${isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'}`}
                  >
                    {/* ตัวเลขวันที่ */}
                    <div className="flex justify-center sm:justify-start mb-1.5">
                      <span
                        className={`text-xs font-semibold leading-none flex items-center justify-center transition ${
                          isSelected
                            ? 'min-w-6 h-6 px-1.5 rounded-full bg-blue-600 text-white shadow-2xs'
                            : isToday
                            ? 'min-w-6 h-6 px-1.5 rounded-full bg-blue-50 text-blue-600 font-bold'
                            : `h-6 px-1 ${current ? 'text-slate-700' : 'text-slate-400'}`
                        }`}
                      >
                        {label}
                      </span>
                    </div>

                    {/* รายการงานในวันนั้น */}
                    {dayTasks && (
                      <div className="space-y-1 flex-1">
                        {dayTasks.map((t) => {
                          const style = TASK_STYLES[t.priority] || TASK_STYLES.normal;
                          const dot = DOT_STYLES[t.priority] || DOT_STYLES.normal;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                alert(`เปิดงาน: ${t.title}${t.time ? ` (${t.time})` : ''}`);
                              }}
                              className={`w-full text-left border rounded-lg px-2 py-1 flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer transition ${style}`}
                              title={`${t.title}${t.time ? ` • ${t.time}` : ''}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
                              <span className="truncate flex-1">{t.title}</span>
                              {t.time && (
                                <span className="hidden md:inline text-[10px] opacity-75 shrink-0">
                                  {t.time}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}