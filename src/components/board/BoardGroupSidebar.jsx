import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  Upload,
  Send,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ChevronRight,
} from 'lucide-react';

export default function BoardGroupSidebar({
  isOpen,
  setIsOpen,
  onOpenGroupInfo,
  onAttachFile,
  onSubmitWork,
}) {
  const [isMobilePopupOpen, setIsMobilePopupOpen] = useState(false);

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

  const renderSubmissionSection = () => (
    <div className="pt-4 border-t border-slate-100 space-y-3">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500">สถานะการส่ง</span>
        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-semibold border border-red-200/70">
          ยังไม่ส่ง
        </span>
      </div>

      <div className="w-full bg-slate-50 border border-dashed border-slate-300 rounded-xl p-3 text-center">
        <p className="text-slate-500 text-[11px] mb-2 m-0">
          แนบไฟล์งานที่เสร็จสิ้นแล้ว
        </p>
        <button
          type="button"
          onClick={onAttachFile}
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
      {/* สำหรับมือถือ: ปุ่มเมนูกลุ่มอยู่ด้านบนเหนือคอลัมน์สิ่งที่ต้องทำ (ไม่มี Sidebar) */}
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
          <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px] font-semibold border border-red-200/70">
            ยังไม่ส่ง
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
              className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100">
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
              <div className="p-5 space-y-4">
                {renderGroupCard(true)}
                {renderSubmissionSection()}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* สำหรับโน้ตบุ๊ก/จอใหญ่: Sidebar ฝั่งซ้ายที่ยุบ-กางได้ */}
      {isOpen ? (
        <div className="hidden md:flex w-60 bg-white border border-slate-200/80 rounded-2xl p-4 flex-col justify-between shrink-0 overflow-y-auto shadow-2xs">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">เมนูกลุ่ม</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                title="ยุบแถบด้านข้าง"
                aria-label="ยุบแถบด้านข้าง"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
            {renderGroupCard(false)}
          </div>
          {renderSubmissionSection()}
        </div>
      ) : (
        <div className="hidden md:flex w-12 bg-white border border-slate-200/80 rounded-2xl py-3 flex-col items-center shrink-0 shadow-2xs">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            title="ขยายแถบด้านข้าง"
            aria-label="ขยายแถบด้านข้าง"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}