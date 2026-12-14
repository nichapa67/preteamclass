import {
  ArrowLeft,
  User,
  CalendarDays,
  Flag,
  FileText,
  Paperclip,
} from 'lucide-react';

export default function SubtaskDetail({ file, onBack }) {
  if (!file) return null;

  const isUrgent = file.priority === 'urgent' || file.priority === 'งานด่วน';
  const isNormal = file.priority === 'normal' || file.priority === 'งานไม่ด่วน';

  const priorityBadgeClass = isUrgent
    ? 'bg-rose-50 text-rose-600 border-rose-200/70'
    : isNormal
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
    : 'bg-blue-50 text-blue-700 border-blue-100';

  const priorityLabel =
    file.priority === 'urgent'
      ? 'งานด่วน'
      : file.priority === 'normal'
      ? 'งานไม่ด่วน'
      : file.priority || 'ไม่ได้กำหนด';

  const attachments = Array.isArray(file.attachments) ? file.attachments : [];

  return (
    <div className="w-full h-full min-h-0 bg-[#F8FBFF] flex flex-col font-sans overflow-hidden">
      {/* TOP BAR */}
      <div className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-slate-900 flex items-center justify-center transition cursor-pointer shrink-0"
          title="ย้อนกลับ"
          aria-label="ย้อนกลับ"
        >
          <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate m-0 leading-tight">
            รายละเอียดไฟล์งาน
          </h2>
          <p className="text-xs text-slate-500 truncate m-0">{file.name}</p>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200/80 rounded-2xl shadow-2xs p-6 sm:p-8 space-y-6">
          {/* ชื่อไฟล์ */}
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 break-words m-0">
                {file.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0">รายละเอียดงานย่อย</p>
            </div>
          </div>

          {/* ข้อมูลสรุป 3 ช่อง: ผู้รับผิดชอบ / วันกำหนดส่ง / ความสำคัญ */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* ผู้รับผิดชอบ */}
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>ผู้รับผิดชอบ</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-300 flex items-center justify-center text-xs font-bold text-slate-900 shrink-0">
                  {file.assignee ? String(file.assignee).charAt(0).toUpperCase() : 'N'}
                </div>
                <span className="text-sm font-semibold text-slate-800 truncate">
                  {file.assignee || 'ไม่ได้ระบุ'}
                </span>
              </div>
            </div>

            {/* วันกำหนดส่ง */}
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
                <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
                <span>วันกำหนดส่ง</span>
              </div>
              <p className="text-sm font-semibold text-slate-800 m-0">
                {file.dueDate || 'ยังไม่ได้กำหนด'}
              </p>
            </div>

            {/* ความสำคัญ */}
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
                <Flag className="w-3.5 h-3.5 text-blue-600" />
                <span>ความสำคัญ</span>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold ${priorityBadgeClass}`}
              >
                {priorityLabel}
              </span>
            </div>
          </div>

          {/* รายละเอียด */}
          <div>
            <h2 className="text-sm font-bold text-slate-800 mb-2 m-0">รายละเอียด</h2>
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 text-sm text-slate-700 leading-relaxed">
              {file.description || 'ยังไม่มีรายละเอียดเพิ่มเติม'}
            </div>
          </div>

          {/* ไฟล์แนบ */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-800 m-0">
                ไฟล์แนบ ({attachments.length})
              </h2>
            </div>

            {attachments.length > 0 ? (
              <div className="space-y-2">
                {attachments.map((att, idx) => (
                  <div
                    key={`${att}-${idx}`}
                    className="bg-slate-50 border border-slate-200/80 rounded-xl py-2.5 px-3.5 flex items-center gap-2.5"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-slate-700 truncate">
                      {typeof att === 'string' ? att : att.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-xl p-4 flex items-center gap-2.5 text-slate-500">
                <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-sm">ยังไม่มีไฟล์แนบ</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}