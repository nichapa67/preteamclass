import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  User,
  Plus,
  X,
  Trash2,
  Calendar,
  FolderKanban,
  KeyRound,
  FileText,
  Upload,
  Link2,
  Lock,
} from 'lucide-react';

export default function AssignmentActions({
  availableAssignments = [],
  onJoinGroup,
  onCreateBoard,
}) {
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // State เข้าร่วมกลุ่ม
  const [groupCode, setGroupCode] = useState('');

  // State สร้างบอร์ด
  const [linkedAssignmentId, setLinkedAssignmentId] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [workType, setWorkType] = useState('group'); // 'individual' | 'group'
  const [files, setFiles] = useState(['ไฟล์งานที่ 1.pdf']);
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');
  const fileInputRef = useRef(null);
  const isLinked = Boolean(linkedAssignmentId);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsJoinModalOpen(false);
        setIsCreateModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const formatToDDMMYYYY = (isoDate) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setCreateError('');
    setLinkedAssignmentId('');
    setTitle('');
    setDueDate('');
    setWorkType('group');
    setFiles(['ไฟล์งานที่ 1.pdf']);
  };

  // เมื่อเลือกเชื่อมกับงานในรายวิชา จะดึงข้อมูลงานนั้นมาเติมให้อัตโนมัติ
  const handleSelectLinkedAssignment = (id) => {
    setLinkedAssignmentId(id);
    if (!id) return;

    const found = availableAssignments.find((a) => String(a.id) === String(id));
    if (found) {
      setTitle(found.title);
      setWorkType(found.workType || 'group');
    }
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!groupCode.trim()) return;
    onJoinGroup?.(groupCode.trim());
    setGroupCode('');
    setIsJoinModalOpen(false);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || saving) return;

    setSaving(true);
    setCreateError('');
    try {
      // รอให้บันทึกลงฐานข้อมูลสำเร็จก่อน จึงปิดฟอร์ม (ถ้าพลาดจะคงข้อมูลที่กรอกไว้)
      await onCreateBoard?.({
        linkedAssignmentId: linkedAssignmentId || null,
        title: title.trim(),
        subject: null, // ยังไม่มีช่องเลือกวิชาในฟอร์ม จึงไม่ระบุ (ประเภทงานเก็บแยกใน workType)
        dueDate: dueDate ? formatToDDMMYYYY(dueDate) : 'ไม่ระบุกำหนดส่ง',
        dueDateIso: dueDate || null, // yyyy-mm-dd หรือ null สำหรับบันทึกลง DB
        workType,
        files,
      });
      closeCreateModal();
    } catch (err) {
      console.error(err);
      setCreateError(
        err?.code === '23505'
          ? 'บอร์ดนี้ถูกสร้างไว้แล้ว'
          : 'สร้างบอร์ดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []).map((f) => f.name);
    if (selected.length > 0) {
      setFiles((prev) => [...prev, ...selected]);
    }
    e.target.value = '';
  };

  return (
    <>
      {/* ปุ่ม Action ด้านขวาของแบนเนอร์ */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setIsJoinModalOpen(true)}
          className="h-10 px-5 rounded-full bg-white/95 hover:bg-white text-slate-800 text-xs sm:text-sm font-semibold shadow-sm border border-white flex items-center gap-2 transition cursor-pointer"
        >
          <Users className="w-4 h-4 text-slate-600" />
          <span>เข้าร่วมกลุ่ม</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="h-10 px-5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/25 flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>สร้างบอร์ด</span>
        </button>
      </div>

      {/* เข้าร่วมกลุ่ม */}
      {isJoinModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setIsJoinModalOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">เข้าร่วมกลุ่มทำงาน</h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      กรอกรหัสเชิญเข้ากลุ่มที่ได้รับจากหัวหน้ากลุ่มหรือเพื่อนร่วมทีม
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsJoinModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleJoinSubmit}>
                <div className="p-6">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    รหัสเข้าร่วมกลุ่ม
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      autoFocus
                      type="text"
                      value={groupCode}
                      onChange={(e) => setGroupCode(e.target.value)}
                      placeholder="เช่น ASDF31"
                      className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsJoinModalOpen(false)}
                    className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={!groupCode.trim()}
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    เข้าร่วมกลุ่ม
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* สร้างบอร์ด */}
      {isCreateModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={closeCreateModal}
          >
            <div
              className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">สร้างบอร์ดใหม่</h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      เชื่อมกับงานในรายวิชาที่มีอยู่ หรือสร้างใหม่สำหรับวางแผนงาน
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit}>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                  {/* เชื่อมกับงานในรายวิชา */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      เชื่อมกับงานในรายวิชา <span className="text-slate-400 font-normal">(ไม่บังคับ)</span>
                    </label>
                    <div className="relative">
                      <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={linkedAssignmentId}
                        onChange={(e) => handleSelectLinkedAssignment(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-800 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition cursor-pointer"
                      >
                        <option value="">ไม่เชื่อมกับงาน (สร้างบอร์ดอิสระ)</option>
                        {availableAssignments.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title} — {item.subject}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* ชื่อบอร์ด */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      ชื่อบอร์ด <span className="text-red-500">*</span>
                    </label>
                    <input
                      autoFocus
                      type="text"
                      placeholder="เช่น โปรเจกต์ระบบจัดการห้องเรียน"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                    />
                  </div>

                  {/* ประเภทงาน: งานเดี่ยว / งานกลุ่ม (ล็อกอัตโนมัติเมื่อเชื่อมกับงานในรายวิชา) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        ประเภทงาน
                      </label>
                      {isLinked && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                          <Lock className="w-3 h-3" />
                          กำหนดตามงานในรายวิชา
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={isLinked}
                        onClick={() => !isLinked && setWorkType('individual')}
                        className={`h-10 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition ${
                          workType === 'individual'
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-slate-200 text-slate-600'
                        } ${
                          isLinked
                            ? workType === 'individual'
                              ? 'cursor-not-allowed opacity-90'
                              : 'cursor-not-allowed opacity-45 bg-slate-50'
                            : 'cursor-pointer hover:bg-slate-50'
                        }`}
                      >
                        <User className="w-4 h-4" />
                        <span>งานเดี่ยว</span>
                      </button>

                      <button
                        type="button"
                        disabled={isLinked}
                        onClick={() => !isLinked && setWorkType('group')}
                        className={`h-10 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition ${
                          workType === 'group'
                            ? 'bg-blue-50 border-blue-500 text-blue-700'
                            : 'bg-white border-slate-200 text-slate-600'
                        } ${
                          isLinked
                            ? workType === 'group'
                              ? 'cursor-not-allowed opacity-90'
                              : 'cursor-not-allowed opacity-45 bg-slate-50'
                            : 'cursor-pointer hover:bg-slate-50'
                        }`}
                      >
                        <Users className="w-4 h-4" />
                        <span>งานกลุ่ม</span>
                      </button>
                    </div>
                  </div>

                  {/* วันกำหนดส่งแบบ dd/mm/yyyy (แสดงเฉพาะตอนสร้างบอร์ดอิสระ) */}
                  {!linkedAssignmentId && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        วันกำหนดส่ง <span className="text-slate-400 font-normal">(ไม่บังคับ)</span>
                      </label>
                      <div className="relative">
                        <div className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm flex items-center justify-between pointer-events-none">
                          <span className={dueDate ? 'text-slate-900' : 'text-slate-400'}>
                            {dueDate ? formatToDDMMYYYY(dueDate) : 'dd/mm/yyyy'}
                          </span>
                          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          onClick={(e) => e.target.showPicker?.()}
                          aria-label="วันกำหนดส่ง"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                    </div>
                  )}

                  {/* ไฟล์งานทั้งหมด */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        ไฟล์งานทั้งหมด ({files.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>เพิ่มไฟล์</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        hidden
                        onChange={handleFileChange}
                      />
                    </div>

                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {files.map((file, index) => (
                        <div
                          key={`${file}-${index}`}
                          className="bg-slate-50 border border-slate-200/80 rounded-xl py-2.5 px-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-medium text-slate-700 truncate">
                              {file}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFiles(files.filter((_, i) => i !== index))}
                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition cursor-pointer shrink-0"
                            aria-label="ลบไฟล์"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {createError && (
                  <div
                    role="alert"
                    className="mx-6 mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
                  >
                    {createError}
                  </div>
                )}

                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={!title.trim() || saving}
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {saving ? 'กำลังบันทึก...' : 'สร้างบอร์ด'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}