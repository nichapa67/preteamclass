import { Menu, GraduationCap } from 'lucide-react';
import UserMenu from './UserMenu';
import ClassMenu from './ClassMenu';

export default function Navbar({ onToggleSidebar, onJoinClass, onCreateClass }) {
  return (
    <header className="bg-white border-b border-slate-200/80 h-14 flex items-center justify-between pl-3 pr-4 sm:pr-6 z-20 shrink-0">
      {/* ฝั่งซ้าย: ปุ่ม Hamburger + โลโก้ TEAMCLASS */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 transition cursor-pointer"
          aria-label="สลับแถบเมนู"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 select-none">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs shadow-blue-600/20">
            <GraduationCap size={18} />
          </div>
          <div className="leading-none">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">TEAM</span>
            <span className="text-lg font-extrabold tracking-tight text-blue-600">CLASS</span>
          </div>
        </div>
      </div>

      {/* ฝั่งขวา: ปุ่ม + (สร้าง/เข้าร่วมชั้นเรียน) และ โปรไฟล์ */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ClassMenu onJoinClass={onJoinClass} onCreateClass={onCreateClass} />
        <UserMenu />
      </div>
    </header>
  );
}