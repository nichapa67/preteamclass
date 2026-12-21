import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  Trash2,
  X,
  Calendar,
  Flag,
  Users,
  FileText,
  Upload,
  ListChecks,
  MessageSquare,
  Send,
  Link2,
} from 'lucide-react';
import { DatesDialog } from './AddCard';
import DependenciesPanel, { DependenciesSummary } from './DependenciesPanel';
import { MEMBERS, PRIORITIES, formatDueDate, EMPTY_DEPENDENCIES, countDependencies, } from '../../lib/boardConstants';
import { toKey } from '../../lib/Date';

const CHIPS = [
  { id: 'due', label: 'วันกำหนดส่ง', icon: Calendar },
  { id: 'priority', label: 'ความสำคัญของงาน', icon: Flag },
  { id: 'assignees', label: 'ผู้รับผิดชอบ', icon: Users },
  { id: 'dependencies', label: 'ลำดับงาน', icon: Link2 },
];

// ผู้รับผิดชอบของงานย่อย
const getOwners = (s) => s.assignees ?? (s.assignee ? [s.assignee] : []);

const findMember = (id) => MEMBERS.find((m) => m.id === id);

function MembersDialog({ members, selected, onClose, onSave }) {
  const [draft, setDraft] = useState(selected);

  const toggle = (id) =>
    setDraft((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleSave = () => onSave(draft.filter((id) => members.some((m) => m.id === id)));

  return createPortal(
    <div
      className="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="px-5 py-3.5 bg-white border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-slate-900 text-sm font-bold m-0">สมาชิกในกลุ่ม</h3>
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

        {/* BODY */}
        <div className="p-5 min-h-[150px] flex flex-col">
          {members.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center px-3 py-4 rounded-xl bg-slate-50 border border-dashed border-slate-200">
              <p className="text-xs text-slate-500 leading-relaxed m-0">
                ยังไม่มีผู้รับผิดชอบงานนี้ กรุณาเลือกผู้รับผิดชอบงานหลักก่อน
                จึงจะมอบหมายงานย่อยได้
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {members.map((m) => (
                <label
                  key={m.id}
                  className="flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-slate-50 cursor-pointer transition"
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-slate-900 shrink-0 ${m.bg}`}
                  >
                    {m.initial}
                  </span>
                  <span className="flex-1 text-sm font-medium text-slate-800">{m.name}</span>
                  <input
                    type="checkbox"
                    checked={draft.includes(m.id)}
                    onChange={() => toggle(m.id)}
                    className="w-4 h-4 rounded border-slate-300 accent-blue-600 cursor-pointer shrink-0"
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200/60 cursor-pointer transition"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition shadow-2xs shadow-blue-600/20"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* หน้ารายละเอียดงานที่สร้างแล้ว */
export default function CardDetail({ columnTitle, card, allCards = [], onCancel, onSave }) {
  const fileInputRef = useRef(null);
  const nextIdRef = useRef(1);
  const [startDate] = useState(() => card.startDate || toKey(new Date()));

  const [title, setTitle] = useState(card.title || '');
  const [dates, setDates] = useState({
    dueDate: card.dueDate || '',
    dueTime: card.dueTime || '',
    hasDue: !!card.dueDate,
    confirmed: !!card.dueDate,
  });
  const [priority, setPriority] = useState(card.priority || '');
  const [subtasks, setSubtasks] = useState(card.subtasks || []);
  const [assignees, setAssignees] = useState(card.assignees || []);
  const [files, setFiles] = useState(card.files || []);
  const [comments, setComments] = useState(card.comments || []);
  const [dependencies, setDependencies] = useState(card.dependencies || EMPTY_DEPENDENCIES);

  const [openPanel, setOpenPanel] = useState(null);
  const [isDatesOpen, setIsDatesOpen] = useState(false);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [memberDialogFor, setMemberDialogFor] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (memberDialogFor) setMemberDialogFor(null);
      else if (isDatesOpen) setIsDatesOpen(false);
      else onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel, isDatesOpen, memberDialogFor]);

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
      return `${formatDueDate(startDate)} - ${formatDueDate(dates.dueDate)}`;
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

  // งานย่อย
  const addSubtask = () => {
    const text = subtaskInput.trim();
    if (!text) return;
    nextIdRef.current += 1;
    setSubtasks((prev) => [
      ...prev,
      { id: `st-${nextIdRef.current}`, text, done: false, assignees: [] },
    ]);
    setSubtaskInput('');
  };

  const toggleSubtask = (id) =>
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));

  const setSubtaskOwners = (id, ids) =>
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, assignees: ids } : s)));

  const removeSubtask = (id) => setSubtasks((prev) => prev.filter((s) => s.id !== id));

  const doneCount = subtasks.filter((s) => s.done).length;

  // ผู้รับผิดชอบ / ไฟล์ / ความคิดเห็น
  const toggleAssignee = (id) => {
    const removing = assignees.includes(id);
    setAssignees((prev) => (removing ? prev.filter((a) => a !== id) : [...prev, id]));
    if (removing) {
      setSubtasks((prev) =>
        prev.map((s) => ({ ...s, assignees: getOwners(s).filter((a) => a !== id) }))
      );
    }
  };

  const handleFiles = (e) => {
    const names = Array.from(e.target.files || []).map((f) => f.name);
    if (names.length) setFiles((prev) => [...prev, ...names]);
    e.target.value = '';
  };

  const addComment = () => {
    const text = commentInput.trim();
    if (!text) return;
    nextIdRef.current += 1;
    setComments((prev) => [...prev, { id: `cm-${nextIdRef.current}`, text }]);
    setCommentInput('');
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      ...card,
      title: title.trim(),
      startDate,
      dueDate: dates.dueDate,
      dueTime: dates.dueTime,
      priority,
      subtasks,
      assignees,
      files,
      comments,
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
                  รายละเอียดงาน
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
              {/* ซ้าย: รายละเอียดงาน */}
              <div className="flex-1 min-w-0 p-5 sm:p-6 md:overflow-y-auto space-y-5">
                {/* ชื่องาน */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    ชื่องาน <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="ตั้งชื่องาน..."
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
                          currentCardId={card.id}
                          onChange={setDependencies}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* ผู้รับผิดชอบ */}
                {assignees.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-2">
                      ผู้รับผิดชอบ
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {assignees.map((id) => {
                        const m = findMember(id);
                        return m ? (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium"
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 ${m.bg}`}
                            >
                              {m.initial}
                            </span>
                            <span>{m.name}</span>
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {/* ลำดับงาน */}
                <DependenciesSummary value={dependencies} allCards={allCards} />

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
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer shrink-0"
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

                {/* ลิสต์งานย่อย */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-slate-800 text-xs font-bold m-0">ลิสต์งานย่อย</h3>
                    {subtasks.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                        เสร็จแล้ว {doneCount}/{subtasks.length}
                      </span>
                    )}
                  </div>

                  {/* ช่องเพิ่มงานย่อยโดยตรง */}
                  <div className="flex gap-2 mb-3">
                    <input
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
                      placeholder="เพิ่มงานย่อยใหม่..."
                      className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                    />
                    <button
                      type="button"
                      onClick={addSubtask}
                      disabled={!subtaskInput.trim()}
                      className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer transition shrink-0"
                    >
                      เพิ่ม
                    </button>
                  </div>

                  {subtasks.length === 0 ? (
                    <div className="py-5 px-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 text-center">
                      <ListChecks className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                      <p className="text-xs text-slate-400 m-0">ยังไม่มีงานย่อย</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {subtasks.map((s) => {
                        const pct = s.done ? 100 : 0;
                        const owners = getOwners(s).map(findMember).filter(Boolean);
                        return (
                          <div
                            key={s.id}
                            className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs"
                          >
                            <input
                              type="checkbox"
                              checked={s.done}
                              onChange={() => toggleSubtask(s.id)}
                              className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                              <div
                                className={`text-xs font-medium truncate ${
                                  s.done ? 'line-through text-slate-400' : 'text-slate-800'
                                }`}
                              >
                                {s.text}
                              </div>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="w-7 text-[10px] font-medium text-slate-400">
                                  {pct}%
                                </span>
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* ผู้รับผิดชอบงานย่อย */}
                            <div className="flex items-center gap-1 shrink-0">
                              {owners.map((m) => (
                                <span
                                  key={m.id}
                                  title={m.name}
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 ${m.bg}`}
                                >
                                  {m.initial}
                                </span>
                              ))}
                              <button
                                type="button"
                                onClick={() => setMemberDialogFor(s.id)}
                                title="เลือกผู้รับผิดชอบงานย่อย"
                                aria-label="เลือกผู้รับผิดชอบงานย่อย"
                                className="w-6 h-6 rounded-full border border-dashed border-slate-300 text-slate-400 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 flex items-center justify-center cursor-pointer transition"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeSubtask(s.id)}
                              aria-label="ลบงานย่อย"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0 cursor-pointer transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* ขวา: ความคิดเห็นทั้งหมด */}
              <div className="w-full md:w-72 shrink-0 bg-slate-50/70 border-t md:border-t-0 md:border-l border-slate-100 p-5 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-slate-800 text-xs font-bold m-0">ความคิดเห็นทั้งหมด</h3>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200/80 text-slate-600 text-[11px] font-semibold">
                    {comments.length}
                  </span>
                </div>

                {/* ช่องเขียนความคิดเห็น */}
                <div className="flex gap-1.5 mb-3 shrink-0">
                  <input
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addComment()}
                    placeholder="เขียนความคิดเห็น..."
                    className="flex-1 min-w-0 h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                  />
                  <button
                    type="button"
                    onClick={addComment}
                    disabled={!commentInput.trim()}
                    aria-label="ส่งความคิดเห็น"
                    className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white flex items-center justify-center cursor-pointer transition shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>

                {comments.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 border border-dashed border-slate-200 rounded-xl bg-white/60">
                    <MessageSquare className="w-6 h-6 text-slate-300 mb-1.5" />
                    <p className="text-xs text-slate-500 m-0">ยังไม่มีความคิดเห็น</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 m-0">
                      เริ่มพูดคุยหรืออัปเดตงานกับเพื่อนในทีมได้ที่นี่
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 overflow-y-auto min-h-0 pr-0.5">
                    {comments.map((c) => (
                      <div
                        key={c.id}
                        className="bg-white border border-slate-200/80 rounded-xl px-3 py-2.5 flex items-start gap-2.5 shadow-2xs"
                      >
                        <span className="w-6 h-6 rounded-full bg-amber-300 flex items-center justify-center text-[10px] font-bold text-slate-900 shrink-0 mt-0.5">
                          N
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed break-words min-w-0 m-0">
                          {c.text}
                        </p>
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
                onClick={handleSave}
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

      {/* หน้าต่างเลือกผู้รับผิดชอบงานย่อย */}
      {memberDialogFor &&
        (() => {
          const target = subtasks.find((s) => s.id === memberDialogFor);
          if (!target) return null;
          return (
            <MembersDialog
              members={assignees.map(findMember).filter(Boolean)}
              selected={getOwners(target)}
              onClose={() => setMemberDialogFor(null)}
              onSave={(ids) => {
                setSubtaskOwners(target.id, ids);
                setMemberDialogFor(null);
              }}
            />
          );
        })()}

      {/* หน้าต่างเลือกวันกำหนดส่ง */}
      {isDatesOpen && (
        <DatesDialog
          initial={dates}
          startDate={startDate}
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