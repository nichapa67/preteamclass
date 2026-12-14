import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  Upload,
  Send,
  X,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MEMBERS } from '../../lib/boardConstants';

export default function BoardGroupSidebar({
  columns = [],
  dueDate = '',
  onOpenGroupInfo,
  onAttachFile,
  onSubmitWork,
}) {
  const [isMobilePopupOpen, setIsMobilePopupOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(true);
  const attachInputRef = useRef(null);

  // คำนวณความคืบหน้าของสมาชิกแต่ละคนจากข้อมูลการ์ดใน columns
  const memberProgress = useMemo(() => {
    const allCards = columns.flatMap((col) =>
      col.cards.map((card) => ({ ...card, columnId: col.id }))
    );

    const baseMembers =
      MEMBERS && MEMBERS.length > 0
        ? MEMBERS
        : [
            { id: 'm1', name: 'มายด์', initial: 'ม', bg: 'bg-sky-100 text-sky-700' },
            { id: 'm2', name: 'ต้น', initial: 'ต', bg: 'bg-blue-100 text-blue-700' },
            { id: 'm3', name: 'แพร', initial: 'พ', bg: 'bg-indigo-100 text-indigo-700' },
          ];

    return baseMembers.map((member) => {
      const assigned = allCards.filter((c) => c.assignees?.includes(member.id));
      const doneCount = assigned.filter((c) => c.columnId === 'done').length;
      const percent = assigned.length > 0 ? Math.round((doneCount / assigned.length) * 100) : 0;
      const taskSummary =
        assigned.length > 0 ? assigned.map((c) => c.title).join(', ') : 'ยังไม่มีงานที่ได้รับมอบหมาย';

      return {
        ...member,
        displayName: member.name || member.initial,
        taskCount: assigned.length,
        doneCount,
        percent,
        taskSummary,
      };
    });
  }, [columns]);

  const handleAttachChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []).map((f) => f.name);
    if (selectedFiles.length > 0) {
      onAttachFile?.(selectedFiles);
    }
    e.target.value = '';
  };

  const renderGroupCard = (closeMobileFirst = false) => (
    <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100/80 text-center">
      <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-2">
        <Users className="w-4 h-4" />
      </div>
      <h3 className="text-slate-900 text-xs font-bold mb-2.5 m-0">
        รายละเอียดภายในกลุ่ม
      </h3>
      <button
        type="button"
        onClick={() => {
          if (closeMobileFirst) setIsMobilePopupOpen(false);
          onOpenGroupInfo();
        }}
        className="w-full h-9 bg-white border border-blue-200/80 rounded-xl text-blue-700 text-xs font-semibold cursor-pointer shadow-2xs"
      >
        ดูข้อมูลกลุ่ม
      </button>
    </div>
  );

  // ส่วนแสดงความคืบหน้าสมาชิก
  const renderMemberProgress = () => (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => setIsProgressOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer transition"
      >
        <span>ความคืบหน้าสมาชิก</span>
        {isProgressOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {isProgressOpen && (
        <div className="space-y-2.5">
          {memberProgress.map((m) => (
            <div
              key={m.id}
              className="bg-white border border-slate-200/70 rounded-xl p-2.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      m.bg || 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {m.initial}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {m.displayName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate" title={m.taskSummary}>
                      {m.taskSummary}
                    </div>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-semibold shrink-0">
                  {m.taskCount} งาน
                </span>
              </div>

              {/* แถบ Progress Bar */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${m.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ส่วนวันที่ต้องส่ง + แนบไฟล์ + ส่งงาน
  const renderSubmissionSection = () => (
    <div className="pt-4 border-t border-slate-100 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-900">
          {dueDate ? `ส่ง ${dueDate}` : 'ยังไม่กำหนดส่ง'}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px] font-semibold border border-red-200/70">
          ยังไม่ส่ง
        </span>
      </div>

      <div className="w-full bg-white border border-dashed border-slate-300 rounded-xl p-3 text-center">
        <p className="text-slate-500 text-[11px] mb-2 m-0">
          แนบไฟล์งานที่เสร็จสิ้นแล้ว
        </p>
        <input
          ref={attachInputRef}
          type="file"
          multiple
          hidden
          onChange={handleAttachChange}
        />
        <button
          type="button"
          onClick={() => attachInputRef.current?.click()}
          className="w-full h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center gap-1.5 text-slate-600 text-xs font-medium cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>แนบไฟล์</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onSubmitWork}
        className="w-full h-10 bg-blue-600 hover:bg-blue-700 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition shadow-xs shadow-blue-600/20"
      >
        <Send className="w-4 h-4" />
        <span>ส่งงาน</span>
      </button>
    </div>
  );

  return (
    <>
      {/* สำหรับมือถือ */}
      <button
        type="button"
        onClick={() => setIsMobilePopupOpen(true)}
        className="md:hidden w-full bg-white border border-slate-200/80 rounded-2xl px-4 py-3 flex items-center justify-between shadow-2xs cursor-pointer shrink-0"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-slate-800">เมนูกลุ่ม</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-100">
            {dueDate ? `ส่ง ${dueDate}` : 'ยังไม่กำหนดส่ง'}
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </button>

      {/* Popup เมนูกลุ่มสำหรับมือถือ */}
      {isMobilePopupOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 md:hidden"
            onClick={() => setIsMobilePopupOpen(false)}
          >
            <div
              className="w-full max-w-sm max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-slate-200/80 flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100 shrink-0">
                <span className="text-sm font-bold text-slate-900">เมนูกลุ่ม</span>
                <button
                  type="button"
                  onClick={() => setIsMobilePopupOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  aria-label="ปิด"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto">
                {renderGroupCard(true)}
                {renderMemberProgress()}
                {renderSubmissionSection()}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* สำหรับหน้าจอแนวนอน: Sidebar ฝั่งซ้าย */}
      <div className="hidden md:flex w-64 bg-white border border-slate-200/80 rounded-2xl p-4 flex-col justify-between gap-4 shrink-0 overflow-y-auto shadow-2xs [scrollbar-width:thin]">
        <div className="space-y-4">
          {renderGroupCard(false)}
          {renderMemberProgress()}
        </div>
        {renderSubmissionSection()}
      </div>
    </>
  );
}