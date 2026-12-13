import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, UserPlus, FolderPlus, X, KeyRound, Users } from 'lucide-react';

const PARTICIPANT_PRESETS = ['30', '50', '100', 'ไม่จำกัด'];

export default function ClassActionMenu({ onJoinClass, onCreateClass }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null); // 'join' | 'create' | null
  const menuRef = useRef(null);

  // State สำหรับเข้าร่วมชั้นเรียน
  const [joinCode, setJoinCode] = useState('');

  // State สำหรับสร้างชั้นเรียน
  const [className, setClassName] = useState('');
  const [room, setRoom] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('50');
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setModal(null);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const closeModal = () => {
    setModal(null);
    setJoinCode('');
    setClassName('');
    setRoom('');
    setMaxParticipants('50');
    setNameError(false);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    onJoinClass?.(joinCode.trim());
    closeModal();
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!className.trim()) {
      setNameError(true);
      return;
    }
    onCreateClass?.({
      title: className.trim(),
      room: room.trim() || 'ห้องเรียนทั่วไป',
      maxParticipants: maxParticipants.trim() || 'ไม่จำกัด',
    });
    closeModal();
  };

  return (
    <>
      {/* ปุ่มเครื่องหมายบวก + Dropdown */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title="สร้างหรือเข้าร่วมชั้นเรียน"
          aria-label="สร้างหรือเข้าร่วมชั้นเรียน"
          className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
            menuOpen
              ? 'bg-blue-50 text-blue-600'
              : 'hover:bg-slate-100 text-slate-600 hover:text-blue-600'
          }`}
        >
          <Plus className="w-5 h-5" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-lg z-50 py-1.5 overflow-hidden"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                setModal('join');
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              เข้าร่วมชั้นเรียน
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                setModal('create');
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              สร้างชั้นเรียน
            </button>
          </div>
        )}
      </div>

      {/* Popup 1: เข้าร่วมชั้นเรียน (ใช้ createPortal เพื่อคลุมและเบลอทั้งหน้าจอรวม Sidebar) */}
      {modal === 'join' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">เข้าร่วมชั้นเรียน</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      กรอกรหัสชั้นเรียนที่ได้รับจากอาจารย์ผู้สอน
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="ปิด"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleJoinSubmit}>
                <div className="p-6">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    รหัสชั้นเรียน
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      autoFocus
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="เช่น cas8b2ff"
                      className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={!joinCode.trim()}
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    เข้าร่วมชั้นเรียน
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Popup 2: สร้างชั้นเรียน */}
      {modal === 'create' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={closeModal}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FolderPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">สร้างชั้นเรียนใหม่</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      กำหนดข้อมูลรายวิชาและจำนวนผู้เรียนที่รองรับ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="ปิด"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCreateSubmit}>
                <div className="p-6 space-y-4">
                  {/* ชื่อชั้นเรียน* */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      ชื่อชั้นเรียน <span className="text-red-500">*</span>
                    </label>
                    <input
                      autoFocus
                      type="text"
                      value={className}
                      onChange={(e) => {
                        setClassName(e.target.value);
                        if (e.target.value.trim()) setNameError(false);
                      }}
                      placeholder="เช่น Seminar 2026"
                      className={`w-full h-11 px-3.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
                        nameError
                          ? 'border-red-400 bg-red-50/30 focus:ring-4 focus:ring-red-500/10'
                          : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                      }`}
                    />
                    {nameError && (
                      <p className="mt-1.5 text-xs text-red-500">กรุณาระบุชื่อชั้นเรียน</p>
                    )}
                  </div>

                  {/* ห้อง */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      หมู่ / ห้องเรียน <span className="text-slate-400 font-normal">(ไม่บังคับ)</span>
                    </label>
                    <input
                      type="text"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      placeholder="เช่น หมู่ 700 หรือ ห้อง 402"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                    />
                  </div>

                  {/* จำนวนผู้เข้าร่วม */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      จำนวนผู้เข้าร่วมสูงสุด
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={maxParticipants}
                        onChange={(e) => setMaxParticipants(e.target.value)}
                        placeholder="พิมพ์จำนวนคน หรือเลือกด้านล่าง"
                        className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PARTICIPANT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setMaxParticipants(preset)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                            maxParticipants === preset
                              ? 'bg-blue-50 border-blue-200 text-blue-600'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {preset === 'ไม่จำกัด' ? preset : `${preset} คน`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer"
                  >
                    สร้างชั้นเรียน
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