import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ClassCard from './components/classroom/ClassCard';
import AssignmentsView from './components/assignments/AssignmentsView';
import ClassDetailView from './components/classroom/Classdetailview';
import TeachingSubjectsView from './components/classroom/TeachingSubjectsView';
import TeacherClassDetailView from './components/classroom/TeacherClassDetailView';
import LoginPage from './components/auth/LoginPage';
import ResetPasswordPage from './components/auth/ResetPasswordPage';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';

// เลือกหน้าตามสถานะการล็อกอิน
function AppGate() {
  const { session, loading, isRecovery } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50 text-blue-600">
        <Loader2 size={32} className="animate-spin" aria-label="กำลังโหลด" />
      </div>
    );
  }
  if (isRecovery) return <ResetPasswordPage />;
  if (!session) return <LoginPage />;
  return <MainApp />;
}


export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}

function MainApp() {
  // เปิดเข้ามา: ถ้าจอกว้างให้กางเมนู (true) ถ้ามือถือให้พับเหลือแต่ไอคอน (false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [teachingOpen, setTeachingOpen] = useState(false);
  const [classesOpen, setClassesOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('home');
  const [selectedSubject, setSelectedSubject] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSelectMenu = (menu) => {
    setSelectedSubject(null);
    setActiveMenu(menu);
  };

  const [subjects] = useState([
    {
      id: 1,
      title: 'Subject2',
      room: 'ห้อง',
      instructor: 'ชื่ออาจารย์',
      dueDate: 'ครบกำหนด วันเสาร์ 23:59 - งาน',
      avatar: 'P',
      avatarBg: 'bg-purple-600',
      headerBg: 'from-blue-400 to-teal-400'
    },
    {
      id: 2,
      title: 'Subject1',
      room: 'ห้อง',
      instructor: 'ชื่ออาจารย์',
      dueDate: '',
      avatar: 'N',
      avatarBg: 'bg-blue-500',
      headerBg: 'from-purple-500 to-pink-500'
    }
  ]);


  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 font-sans text-gray-800">

      {/* Navbar */}
      <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="flex-1 flex overflow-hidden">

        {/* Sidebar */}
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          activeMenu={activeMenu}
          setActiveMenu={handleSelectMenu}
          teachingOpen={teachingOpen}
          setTeachingOpen={setTeachingOpen}
          classesOpen={classesOpen}
          setClassesOpen={setClassesOpen}
          subjects={subjects}
          onSelectSubject={(sub) => {
            setActiveMenu('home');
            setSelectedSubject(sub);
          }}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-white">

          {selectedSubject && activeMenu === 'home' && (
            <ClassDetailView subject={selectedSubject} />
          )}

          {selectedSubject && activeMenu === 'teaching' && (
            <TeacherClassDetailView subject={selectedSubject} />
          )}

          {activeMenu === 'home' && !selectedSubject && (
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,260px)] gap-6">
                {subjects.map((sub) => (
                  <ClassCard key={sub.id} subject={sub} onClick={() => setSelectedSubject(sub)} />
                ))}
              </div>
            </div>
          )}

          {activeMenu === 'assignments' && !selectedSubject && (
            <AssignmentsView />
          )}

          {activeMenu === 'teaching' && !selectedSubject && (
            <TeachingSubjectsView
              onSubjectClick={(sub) => setSelectedSubject(sub)}
            />
          )}

          {activeMenu !== 'home' &&
           activeMenu !== 'assignments' &&
           activeMenu !== 'teaching' &&
           !selectedSubject && (
            <div className="max-w-7xl mx-auto text-center py-20 text-gray-400">
              <h2 className="text-xl font-medium">หน้านี้กำลังอยู่ในระหว่างพัฒนา</h2>
            </div>
          )}
        </main>
      </div>

    </div>
  );
}
