import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link2 } from 'lucide-react';
import {
  Plus,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Flag,
  ListChecks,
  Users,
  FileText,
  Upload,
  Clock,
} from 'lucide-react';
import { THAI_MONTHS, toBuddhistYear, toKey, buildMonthGrid, addMonths } from '../../lib/Date';
import { MEMBERS, PRIORITIES, formatDueDate, EMPTY_DEPENDENCIES, countDependencies, } from '../../lib/boardConstants';
import DependenciesPanel from './DependenciesPanel';

const CHIPS = [
  { id: 'due', label: 'วันกำหนดส่ง', icon: Calendar },
  { id: 'priority', label: 'ความสำคัญของงาน', icon: Flag },
  { id: 'assignees', label: 'ผู้รับผิดชอบ', icon: Users },
  { id: 'dependencies', label: 'ลำดับงาน', icon: Link2 },
];

const WEEK_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// เวลาให้เลือกทุก 30 นาที
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, '0');
  const m = i % 2 === 0 ? '00' : '30';
  return `${h}:${m}`;
});

export function DatesDialog({ initial, startDate, onClose, onSave }) {
  const today = new Date();
  const base = initial.dueDate ? new Date(`${initial.dueDate}T00:00:00`) : today;

  const [view, setView] = useState({ year: base.getFullYear(), month: base.getMonth() });
  const [dueDate, setDueDate] = useState(initial.dueDate);
  const [dueTime, setDueTime] = useState(initial.dueTime);
  const [hasDue, setHasDue] = useState(initial.hasDue);
  const [errorMsg, setErrorMsg] = useState('');

  const cells = buildMonthGrid(view.year, view.month);
  const goMonth = (delta) => setView((v) => addMonths(v.year, v.month, delta));

  // คลิกวันบนปฏิทิน = เลือกวันครบกำหนด
  const pickDay = (key) => {
    if (!hasDue || key < startDate) return;
    setDueDate(key);
    setErrorMsg('');
  };

  // สลับโหมด: มีวันครบกำหนด / ไม่มีวันครบกำหนด
  const chooseMode = (withDue) => {
    setErrorMsg('');
    setHasDue(withDue);
    if (!withDue) {
      setDueDate('');
      setDueTime('');
    }
  };

  const clearAll = () => {
    setDueDate('');
    setDueTime('');
    setErrorMsg('');
  };

  const handleSave = () => {
    if (hasDue && !dueDate) {
      setErrorMsg('กรุณาเลือกวันที่ครบกำหนดบนปฏิทินก่อน');
      return;
    }
    onSave({
      dueDate: hasDue ? dueDate : '',
      dueTime: hasDue ? dueTime : '',
      hasDue,
      confirmed: true,
    });
  };

  const rangeText = hasDue
    ? `${formatDueDate(startDate)} - ${dueDate ? formatDueDate(dueDate) : 'ว/ด/ป ที่ครบกำหนด'}`
    : `${formatDueDate(startDate)} - ไม่มีวันครบกำหนด`;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-slate-900 text-sm font-bold">กำหนดวันส่งงาน</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
            aria-label="ปิด"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4">
          {/* เดือน/ปี พ.ศ. + ปุ่มเลื่อนเดือน */}
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={() => goMonth(-1)}
              className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition"
              aria-label="เดือนก่อนหน้า"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-slate-900 text-xs font-bold">
              {THAI_MONTHS[view.month]} {toBuddhistYear(view.year)}
            </span>
            <button
              type="button"
              onClick={() => goMonth(1)}
              className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer transition"
              aria-label="เดือนถัดไป"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* ปฏิทิน */}
          <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-1">
            {WEEK_HEADERS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div
            className={`grid grid-cols-7 gap-y-0.5 text-center text-xs transition ${
              hasDue ? '' : 'opacity-40 pointer-events-none'
            }`}
          >
            {cells.map(({ date, current }) => {
              const key = toKey(date);
              const isPast = key < startDate;
              const isStart = key === startDate;
              const isDue = key === dueDate;
              const inRange = dueDate && key > startDate && key < dueDate;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isPast}
                  onClick={() => pickDay(key)}
                  className={`h-7 rounded-lg flex items-center justify-center font-medium transition ${
                    isPast
                      ? 'text-slate-300 cursor-not-allowed'
                      : `cursor-pointer ${current ? 'text-slate-700' : 'text-slate-400'} ${
                          inRange ? 'bg-blue-50 text-blue-700 rounded-none' : 'hover:bg-slate-100'
                        }`
                  } ${
                    isStart && !isDue ? 'ring-1 ring-blue-400 text-blue-600 font-bold' : ''
                  } ${
                    isDue ? '!bg-blue-600 !text-white font-bold shadow-2xs' : ''
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* เลือกโหมด: มีวันครบกำหนด / ไม่มีวันครบกำหนด */}
          <div className="grid grid-cols-2 gap-1.5 mt-3.5 p-1 bg-slate-100 rounded-xl">
            {[
              { value: true, label: 'มีวันครบกำหนด' },
              { value: false, label: 'ไม่มีวันครบกำหนด' },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => chooseMode(opt.value)}
                className={`h-7 rounded-lg text-[11px] font-semibold cursor-pointer transition ${
                  hasDue === opt.value
                    ? 'bg-white text-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <p className="mt-2 text-[11px] font-medium text-rose-600 m-0">{errorMsg}</p>
          )}

          {/* ช่วงวันที่ + เวลา */}
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex-1 min-w-0 h-8 bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 flex items-center text-[11px] font-medium text-slate-700 truncate">
              {rangeText}
            </div>
            <div className="relative w-24 shrink-0">
              <Clock className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={dueTime}
                disabled={!hasDue}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-8 bg-slate-50 border border-slate-200/80 rounded-xl pl-7 pr-2 text-[11px] font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">เวลา</option>
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer transition"
          >
            ล้างวันที่
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition shadow-2xs shadow-blue-600/20"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ADD CARD MODAL */
export default function AddCard({ columnTitle, allCards = [], onCancel, onSubmit }) {
  const fileInputRef = useRef(null);

  // วันที่สร้างงาน = วันตามเครื่องใช้เป็นวันที่เริ่มเสมอ
  const [createdKey] = useState(() => toKey(new Date()));

  const [title, setTitle] = useState('');
  const [dates, setDates] = useState({
    dueDate: '',
    dueTime: '',
    hasDue: false,
    confirmed: false,
  });
  const [priority, setPriority] = useState('');
  const [subtasks, setSubtasks] = useState([]); // { id, text, done }
  const [assignees, setAssignees] = useState([]);
  const [files, setFiles] = useState([]);
  const [dependencies, setDependencies] = useState(EMPTY_DEPENDENCIES);

  const [openPanel, setOpenPanel] = useState(null);
  const [isDatesOpen, setIsDatesOpen] = useState(false);
  const [subtaskInput, setSubtaskInput] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (isDatesOpen) setIsDatesOpen(false);
      else onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel, isDatesOpen]);

  const depCount = countDependencies(dependencies);

  const hasValue = {
    due: dates.confirmed,
    priority: !!priority,
    assignees: assignees.length > 0,
    dependencies: depCount > 0,
  };

  const chipLabel = (chip) => {
    if (chip.id === 'due' && dates.confirmed && !dates.dueDate) return 'ไม่มีวันครบกำหนด';
    if (chip.id === 'due' && dates.dueDate) {
      return `${formatDueDate(createdKey)} - ${formatDueDate(dates.dueDate)}`;
    }
    if (chip.id === 'priority' && priority) return PRIORITIES[priority];
    if (chip.id === 'assignees' && assignees.length > 0) return `ผู้รับผิดชอบ (${assignees.length})`;
    if (chip.id === 'dependencies' && depCount > 0) return `ลำดับงาน (${depCount})`;
    return chip.label;
  };

  const handleChipClick = (id) => {
    if (id === 'due') {
      setOpenPanel(null);
      setIsDatesOpen(true);
      return;
    }
    setOpenPanel(openPanel === id ? null : id);
  };

  const addSubtask = () => {
    const text = subtaskInput.trim();
    if (!text) return;
    setSubtasks((prev) => [...prev, { id: Date.now(), text, done: false }]);
    setSubtaskInput('');
  };

  const toggleSubtask = (id) =>
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));

  const removeSubtask = (id) => setSubtasks((prev) => prev.filter((s) => s.id !== id));

  const toggleAssignee = (id) =>
    setAssignees((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const handleFiles = (e) => {
    const names = Array.from(e.target.files || []).map((f) => f.name);
    if (names.length) setFiles((prev) => [...prev, ...names]);
    e.target.value = '';
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      id: `c${Date.now()}`,
      title: title.trim(),
      startDate: createdKey,
      dueDate: dates.dueDate,
      dueTime: dates.dueTime,
      priority,
      subtasks,
      assignees,
      files,
      dependencies,
    });
  };

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={onCancel}
        >
          <div
            className="w-full max-w-3xl max-h-[calc(100vh-32px)] bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold shrink-0">
                  {columnTitle}
                </span>
                <h2 className="text-slate-900 text-base sm:text-lg font-bold truncate m-0">
                  เพิ่มการ์ดงานใหม่
                </h2>
              </div>

              <button
                type="button"
                onClick={onCancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                aria-label="ปิด"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* BODY */}
            <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
              {/* ซ้าย: รายละเอียดการ์ด */}
              <div className="flex-1 min-w-0 p-5 sm:p-6 md:overflow-y-auto space-y-5">
                {/* ชื่องาน */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ชื่องาน <span className="text-red-500">*</span>
                  </label>
                  <input
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                    placeholder="ตั้งชื่องานที่ต้องทำ..."
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                  />
                </div>

                {/* ปุ่มตัวเลือก */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    ตัวเลือกเพิ่มเติม
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CHIPS.map((chip) => {
                      const Icon = chip.icon;
                      const isOpen = openPanel === chip.id || (chip.id === 'due' && isDatesOpen);
                      const active = isOpen || hasValue[chip.id];

                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => handleChipClick(chip.id)}
                          className={`h-8 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition ${
                            active
                              ? 'bg-blue-600 text-white shadow-2xs shadow-blue-600/20'
                              : 'bg-blue-50/80 text-blue-700 border border-blue-100 hover:bg-blue-100/80'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{chipLabel(chip)}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* พาเนลของแต่ละตัวเลือก */}
                  {openPanel && (
                    <div className="mt-3 bg-blue-50/40 border border-blue-100 rounded-xl p-3.5">
                      {openPanel === 'priority' && (
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(PRIORITIES).map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setPriority(priority === key ? '' : key)}
                              className={`h-8 px-3.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                                priority === key
                                  ? key === 'urgent'
                                    ? 'bg-rose-500 text-white shadow-2xs'
                                    : 'bg-emerald-600 text-white shadow-2xs'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      )}

                      {openPanel === 'assignees' && (
                        <div className="flex flex-wrap gap-2">
                          {MEMBERS.map((m) => {
                            const on = assignees.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => toggleAssignee(m.id)}
                                className={`h-8 pl-1 pr-3 rounded-full flex items-center gap-2 text-xs font-medium cursor-pointer transition ${
                                  on
                                    ? 'bg-white ring-2 ring-blue-500 text-blue-700 font-semibold'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 ${m.bg}`}
                                >
                                  {m.initial}
                                </span>
                                <span>{m.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      
                      {openPanel === 'dependencies' && (
                        <DependenciesPanel
                          value={dependencies}
                          allCards={allCards}
                          onChange={setDependencies}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* ไฟล์งานทั้งหมด */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-slate-800 text-xs font-bold m-0">
                      ไฟล์งานทั้งหมด ({files.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>เพิ่มไฟล์</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {files.map((file, idx) => (
                      <div
                        key={`${file}-${idx}`}
                        className="bg-slate-50 border border-slate-200/80 rounded-xl py-2.5 px-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium text-slate-700 truncate">{file}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition cursor-pointer shrink-0"
                          aria-label="ลบไฟล์"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-10 bg-slate-50/70 hover:bg-blue-50/50 border border-dashed border-slate-300 hover:border-blue-400 rounded-xl flex items-center justify-center gap-1.5 text-slate-500 hover:text-blue-600 text-xs font-medium cursor-pointer transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>อัปโหลดไฟล์แนบ</span>
                    </button>
                    <input ref={fileInputRef} type="file" multiple hidden onChange={handleFiles} />
                  </div>
                </div>
              </div>

              {/* ขวา: ลิสต์งานย่อย */}
              <div className="w-full md:w-72 shrink-0 bg-slate-50/70 border-t md:border-t-0 md:border-l border-slate-100 p-5 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-slate-800 text-xs font-bold m-0">ลิสต์งานย่อย</h3>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200/80 text-slate-600 text-[11px] font-semibold">
                    {subtasks.filter((s) => s.done).length}/{subtasks.length}
                  </span>
                </div>

                {/* ช่องเพิ่มงานย่อยอยู่ฝั่งขวาเลย */}
                <div className="flex gap-1.5 mb-3 shrink-0">
                  <input
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
                    placeholder="เพิ่มงานย่อย..."
                    className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                  />
                  <button
                    type="button"
                    onClick={addSubtask}
                    disabled={!subtaskInput.trim()}
                    className="h-9 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer transition shrink-0"
                  >
                    เพิ่ม
                  </button>
                </div>

                {subtasks.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 border border-dashed border-slate-200 rounded-xl bg-white/60">
                    <ListChecks className="w-6 h-6 text-slate-300 mb-1.5" />
                    <p className="text-xs text-slate-500 m-0">ยังไม่มีงานย่อย</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 m-0">
                      พิมพ์ชื่องานย่อยด้านบนเพื่อแบ่งขั้นตอนงาน
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 overflow-y-auto min-h-0 pr-0.5">
                    {subtasks.map((s) => (
                      <div
                        key={s.id}
                        className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 flex items-center gap-2.5 shadow-2xs"
                      >
                        <input
                          type="checkbox"
                          checked={s.done}
                          onChange={() => toggleSubtask(s.id)}
                          className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
                        />
                        <span
                          className={`flex-1 min-w-0 truncate text-xs font-medium ${
                            s.done ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {s.text}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSubtask(s.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 cursor-pointer shrink-0 transition"
                          aria-label="ลบงานย่อย"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* FOOTER */}
            <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onCancel}
                className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!title.trim()}
                className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                เสร็จสิ้น
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* หน้าต่างเลือกวันกำหนดส่ง */}
      {isDatesOpen && (
        <DatesDialog
          initial={dates}
          startDate={createdKey}
          onClose={() => setIsDatesOpen(false)}
          onSave={(next) => {
            setDates(next);
            setIsDatesOpen(false);
          }}
        />
      )}
    </>
  );
}