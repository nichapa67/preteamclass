import {
  Home,
  ClipboardList,
  Users,
  GraduationCap,
  Archive,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function Sidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  activeMenu,
  setActiveMenu,
  teachingOpen,
  setTeachingOpen,
  classesOpen,
  setClassesOpen,
  subjects = [],
  onSelectSubject,
}) {
  const handleSelectMenu = (menuKey) => {
    setActiveMenu(menuKey);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <>
      {/* ฉากหลังมืดแบบไม่เบลอ (แสดงเฉพาะบนโทรศัพท์ตอนเปิดเมนู) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 top-14 bg-slate-900/30 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Placeholder กันพื้นที่ไว้ 64px บนโทรศัพท์ เพื่อไม่ให้การ์ดชั้นเรียนขยับหรือโดนเบียดตอนเปิดเมนู */}
      <div className="w-16 shrink-0 md:hidden" aria-hidden="true" />

      <aside
        className={`
          fixed top-14 bottom-0 left-0 md:static md:h-full z-30
          bg-white border-r border-slate-200/80
          transition-all duration-300 ease-in-out flex flex-col shrink-0 overflow-hidden
          ${isSidebarOpen ? 'w-64 shadow-xl md:shadow-none' : 'w-16'}
        `}
      >
        <div className="py-3 flex flex-col space-y-1 overflow-y-auto overflow-x-hidden flex-1">
          {/* หน้าแรก */}
          <button
            type="button"
            onClick={() => handleSelectMenu('home')}
            title="หน้าแรก"
            className={`flex items-center px-2.5 py-2.5 mx-3 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeMenu === 'home'
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="ml-3.5 text-sm">หน้าแรก</span>}
          </button>

          {/* งานของฉัน */}
          <button
            type="button"
            onClick={() => handleSelectMenu('assignments')}
            title="งานของฉัน"
            className={`flex items-center px-2.5 py-2.5 mx-3 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeMenu === 'assignments'
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            <ClipboardList className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="ml-3.5 text-sm">งานของฉัน</span>}
          </button>

          {/* การสอน */}
          <div>
            <button
              type="button"
              title="การสอน"
              onClick={() => {
                if (!isSidebarOpen) setIsSidebarOpen(true);
                setTeachingOpen(!teachingOpen);
              }}
              className="w-[calc(100%-1.5rem)] flex items-center justify-between px-2.5 py-2.5 mx-3 rounded-xl hover:bg-slate-100 text-slate-700 transition cursor-pointer whitespace-nowrap"
            >
              <div className="flex items-center min-w-0">
                <Users className="w-5 h-5 shrink-0" />
                {isSidebarOpen && <span className="ml-3.5 text-sm">การสอน</span>}
              </div>
              {isSidebarOpen &&
                (teachingOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                ))}
            </button>

            {isSidebarOpen && teachingOpen && (
              <div className="pl-12 pr-3 py-1 space-y-1 text-sm text-slate-600 whitespace-nowrap">
                <div
                  className={`py-1.5 px-2.5 rounded-lg cursor-pointer transition-colors ${
                    activeMenu === 'teaching'
                      ? 'text-blue-600 font-medium bg-blue-50/60'
                      : 'hover:text-blue-600 hover:bg-slate-50'
                  }`}
                  onClick={() => handleSelectMenu('teaching')}
                >
                  วิชาที่กำลังสอน
                </div>
                <div className="py-1.5 px-2.5 rounded-lg hover:text-blue-600 hover:bg-slate-50 cursor-pointer transition-colors">
                  รอการตรวจ
                </div>
              </div>
            )}
          </div>

          {/* ชั้นเรียน */}
          <div>
            <button
              type="button"
              title="ชั้นเรียน"
              onClick={() => {
                if (!isSidebarOpen) setIsSidebarOpen(true);
                setClassesOpen(!classesOpen);
              }}
              className="w-[calc(100%-1.5rem)] flex items-center justify-between px-2.5 py-2.5 mx-3 rounded-xl hover:bg-slate-100 text-slate-700 transition cursor-pointer whitespace-nowrap"
            >
              <div className="flex items-center min-w-0">
                <GraduationCap className="w-5 h-5 shrink-0" />
                {isSidebarOpen && <span className="ml-3.5 text-sm">ชั้นเรียน</span>}
              </div>
              {isSidebarOpen &&
                (classesOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                ))}
            </button>

            {isSidebarOpen && classesOpen && (
              <div className="pl-12 pr-3 py-1 space-y-1 text-sm text-slate-600">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    onClick={() => {
                      if (onSelectSubject) onSelectSubject(sub);
                      if (window.innerWidth < 768) setIsSidebarOpen(false);
                    }}
                    className="py-1.5 px-2.5 rounded-lg hover:text-blue-600 hover:bg-slate-50 cursor-pointer truncate transition-colors"
                  >
                    {sub.title}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ชั้นเรียนที่เก็บ */}
          <button
            type="button"
            onClick={() => handleSelectMenu('archived')}
            title="ชั้นเรียนที่เก็บ"
            className={`flex items-center px-2.5 py-2.5 mx-3 rounded-xl transition cursor-pointer whitespace-nowrap ${
              activeMenu === 'archived'
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            <Archive className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span className="ml-3.5 text-sm">ชั้นเรียนที่เก็บ</span>}
          </button>
        </div>
      </aside>
    </>
  );
}