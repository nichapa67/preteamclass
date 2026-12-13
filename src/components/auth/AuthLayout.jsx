import { useEffect, useState } from 'react';
import {
  GraduationCap,
  ClipboardList,
  MessageSquare,
  MoreVertical,
  CheckCircle2,
  Columns3,
  Eye,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const STEPS = [
  {
    id: 0,
    title: 'เข้าร่วมชั้นเรียน ดูประกาศและงานที่ได้รับมอบหมาย',
    desc: 'รวมประกาศวิชา กำหนดส่ง และงานเดี่ยวหรือกลุ่ม',
  },
  {
    id: 1,
    title: 'วางโครงสร้างและแบ่งงานบนบอร์ด',
    desc: 'แตกงานย่อยเป็นคอลัมน์ ใครรับผิดชอบส่วนไหน อัปเดตสถานะได้ทันที',
  },
  {
    id: 2,
    title: 'เห็นภาพรวมการแบ่งงานของทั้งกลุ่ม',
    desc: 'ตรวจสอบได้ทันทีว่ากลุ่มวางโครงสร้างยังไง ใครทำอะไร และทำวันไหน',
  },
];

function Brand({ large = false, className = '' }) {
  return (
    <div className={`flex items-center ${large ? 'gap-3.5' : 'gap-2.5'} ${className}`}>
      <div
        className={`bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 ${
          large ? 'w-13 h-13 rounded-2xl' : 'w-9 h-9 rounded-xl'
        }`}
      >
        <GraduationCap size={large ? 30 : 20} />
      </div>
      <div className="leading-none">
        <span
          className={`font-extrabold tracking-tight text-slate-900 ${
            large ? 'text-3xl' : 'text-lg'
          }`}
        >
          TEAM
        </span>
        <span
          className={`font-extrabold tracking-tight text-blue-600 ${
            large ? 'text-3xl' : 'text-lg'
          }`}
        >
          CLASS
        </span>
      </div>
    </div>
  );
}

/* ---------- การ์ด 1: หน้าฟอรัมชั้นเรียน ---------- */
function ClassroomCard() {
  return (
    <div className="h-full flex flex-col justify-between gap-2.5">
      <div className="flex items-center gap-4 border-b border-slate-100 text-[11px] font-medium shrink-0">
        <span className="pb-1.5 text-blue-600 border-b-2 border-blue-600 font-semibold">
          ฟอรัม
        </span>
        <span className="pb-1.5 text-slate-500">งานในชั้นเรียน</span>
        <span className="pb-1.5 text-slate-500">บุคคล</span>
      </div>

      <div className="rounded-xl bg-gradient-to-r from-blue-500 via-sky-500 to-cyan-400 px-4 py-3 text-white shrink-0">
        <p className="text-base font-bold tracking-tight leading-tight">Subject</p>
        <p className="text-[11px] text-blue-50 mt-0.5">กลุ่มเรียน 1 • อ.สมชาย</p>
      </div>

      <div className="grid grid-cols-12 gap-2.5 flex-1 min-h-0">
        <div className="col-span-4 rounded-xl border border-blue-100 bg-white p-2.5 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-bold text-slate-800">เร็วๆ นี้</p>
            <div className="mt-1.5 space-y-1 text-[9.5px] text-slate-600 leading-snug">
              <p className="truncate">เสาร์ 23:59 - โครงงานกลุ่ม</p>
            </div>
          </div>
          <p className="text-[10px] font-semibold text-blue-600 text-right mt-2">ดูทั้งหมด</p>
        </div>

        <div className="col-span-8 flex flex-col gap-2 min-w-0">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <ClipboardList size={12} />
              </div>
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold text-slate-800 truncate">
                  อ.สมชาย โพสต์งานใหม่: โครงงานกลุ่ม
                </p>
                <p className="text-[9.5px] text-slate-400">12 พ.ย.</p>
              </div>
            </div>
            <MoreVertical size={12} className="text-slate-400 shrink-0" />
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 flex flex-col justify-between flex-1 overflow-hidden">
            <div className="px-2.5 pt-2 pb-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                    ส
                  </span>
                  <div className="leading-tight">
                    <p className="text-[10.5px] font-semibold text-slate-800">อ.สมชาย</p>
                    <p className="text-[9px] text-slate-400">12 พ.ย.</p>
                  </div>
                </div>
                <MoreVertical size={12} className="text-slate-400 shrink-0" />
              </div>
              <p className="mt-1.5 text-[10.5px] text-slate-700 leading-snug truncate">
                จับกลุ่ม 3 คน เพื่อทำโครงงานออกแบบฐานข้อมูลครับ
              </p>
            </div>

            <div className="border-t border-slate-200/70 px-2.5 py-1.5 flex items-center gap-1.5 text-[10px] text-blue-600 font-medium bg-white/60">
              <MessageSquare size={11} />
              <span>เพิ่มความคิดเห็น</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- การ์ด 2: กระดานบอร์ดแบบ Trello ---------- */
function BoardCard() {
  const columns = [
    {
      name: 'ต้องทำ',
      count: 1,
      dot: 'bg-slate-400',
      tasks: [{ title: 'เตรียมสไลด์นำเสนอ', owner: 'พ', color: 'bg-indigo-100 text-indigo-700' }],
    },
    {
      name: 'กำลังทำ',
      count: 1,
      dot: 'bg-blue-500',
      highlight: true,
      tasks: [{ title: 'สรุปรายงานบทที่ 3', owner: 'ต', color: 'bg-blue-100 text-blue-700' }],
    },
    {
      name: 'เสร็จแล้ว',
      count: 2,
      dot: 'bg-emerald-500',
      tasks: [
        { title: 'ออกแบบ ER Diagram', owner: 'ม', color: 'bg-sky-100 text-sky-700' },
        { title: 'เก็บ Requirement', owner: 'ม', color: 'bg-sky-100 text-sky-700' },
      ],
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <Columns3 size={15} className="text-blue-600" />
          <span className="text-xs font-semibold text-slate-800">บอร์ดกลุ่ม 4 • โครงงานฐานข้อมูล</span>
        </div>
        <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
          4 การ์ด
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 flex-1">
        {columns.map((col) => (
          <div
            key={col.name}
            className={`rounded-xl p-2 border flex flex-col ${
              col.highlight
                ? 'bg-blue-50/60 border-blue-200'
                : 'bg-slate-50/80 border-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                {col.name}
              </span>
              <span className="text-[10px] text-slate-400">{col.count}</span>
            </div>

            <div className="space-y-1.5">
              {col.tasks.map((task) => (
                <div
                  key={task.title}
                  className="rounded-lg bg-white p-2 border border-slate-100 shadow-xs"
                >
                  <p className="text-[11px] font-medium text-slate-700 leading-snug">
                    {task.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="h-1 w-6 rounded-full bg-blue-200" />
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-semibold flex items-center justify-center ${task.color}`}
                    >
                      {task.owner}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- การ์ด 3: มุมมองอาจารย์เห็นภาพรวมการแบ่งงาน ---------- */
function TeacherOverviewCard() {
  const members = [
    {
      name: 'มายด์',
      initials: 'ม',
      color: 'bg-sky-100 text-sky-700',
      tasks: 'ER Diagram, เก็บ Requirement',
      date: 'อัปเดต 12 พ.ย.',
      count: '2 งาน',
      percent: 'w-full',
    },
    {
      name: 'ต้น',
      initials: 'ต',
      color: 'bg-blue-100 text-blue-700',
      tasks: 'สรุปรายงานบทที่ 3',
      date: 'อัปเดต 14 พ.ย.',
      count: '1 งาน',
      percent: 'w-1/2',
    },
    {
      name: 'แพร',
      initials: 'พ',
      color: 'bg-indigo-100 text-indigo-700',
      tasks: 'เตรียมสไลด์นำเสนอ',
      date: 'อัปเดต 15 พ.ย.',
      count: '1 งาน',
      percent: 'w-1/2',
    },
  ];

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <Eye size={15} className="text-blue-600" />
          <span className="text-xs font-semibold text-slate-800">มุมมองการแบ่งงานกลุ่ม 4</span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <FileCheck2 size={11} /> ส่งงานแล้ว
        </span>
      </div>

      <div className="space-y-2 my-2">
        {members.map((m) => (
          <div
            key={m.name}
            className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${m.color}`}
                >
                  {m.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {m.name}{' '}
                    <span className="font-normal text-slate-500">• {m.tasks}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">{m.date}</p>
                </div>
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                {m.count}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
              <div className={`h-full rounded-full bg-blue-500 ${m.percent}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] text-blue-700 bg-blue-50/80 rounded-lg px-3 py-1.5 font-medium shrink-0">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 size={13} /> แบ่งโครงสร้างงานชัดเจน ครบทุกคน
        </span>
        <span>4/4 งาน</span>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }) {
  const [step, setStep] = useState(0);

  const prevStep = () => setStep((s) => (s - 1 + STEPS.length) % STEPS.length);
  const nextStep = () => setStep((s) => (s + 1) % STEPS.length);

  // สลับสเต็ปอัตโนมัติทุก 4.5 วินาที (รีเซ็ตเวลาใหม่เมื่อกดเปลี่ยนเอง)
  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % STEPS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [step]);

  const current = STEPS[step];

  return (
    <div className="min-h-screen flex bg-white font-sans text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-slide {
          animation: fadeSlideUp 0.3s ease-out forwards;
        }
      `}</style>

      {/* ฝั่งซ้าย: ธีมขาว-ฟ้าลายจุด */}
      <aside
        className="hidden lg:flex w-[50%] max-w-2xl flex-col justify-between p-10 xl:p-12 border-r border-slate-100 relative overflow-hidden"
        style={{
          backgroundColor: '#F5F9FF',
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-200/40 blur-3xl"
        />

        {/* โลโก้ใหญ่ตรงกลางด้านบน */}
        <div className="relative z-10 flex justify-center pt-1">
          <Brand large />
        </div>

        {/* โซนเนื้อหาหลัก */}
        <div className="relative z-10 my-auto py-6">
          <div className="max-w-md mx-auto">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                จัดการชั้นเรียนและงานกลุ่มไว้ในที่เดียว
              </h2>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">
                งานกลุ่มโปร่งใส <span className="text-blue-600">เห็นทุกขั้นตอน</span>
              </p>
            </div>

            {/* หัวข้อแบบ Stepper: 1 ──── 2 ──── 3 */}
            <div className="mt-6">
              <div className="flex items-center">
                {STEPS.map((s, idx) => {
                  const isActive = step === s.id;
                  const isPassed = step > s.id;
                  return (
                    <div
                      key={s.id}
                      className={`flex items-center ${idx < STEPS.length - 1 ? 'flex-1' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setStep(s.id)}
                        aria-label={`ขั้นตอนที่ ${s.id + 1}`}
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                            : isPassed
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-slate-400 border border-blue-200 hover:border-blue-400 hover:text-blue-600'
                        }`}
                      >
                        {s.id + 1}
                      </button>

                      {idx < STEPS.length - 1 && (
                        <div className="flex-1 h-0.5 mx-2 rounded-full bg-blue-200/80 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 transition-all duration-500 ease-out"
                            style={{ width: step > idx ? '100%' : '0%' }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div key={`desc-${step}`} className="mt-3.5 min-h-[44px] animate-fade-slide">
                <p className="text-sm font-semibold text-slate-800">{current.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{current.desc}</p>
              </div>
            </div>

            {/* การ์ดจำลองหน้าจอ + ปุ่มเลื่อนซ้ายขวา < > ข้างการ์ด */}
            <div className="relative mt-4">
              <button
                type="button"
                onClick={prevStep}
                aria-label="ก่อนหน้า"
                className="absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full border border-blue-100 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-md shadow-blue-900/5 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="rounded-2xl bg-white border border-blue-100/90 shadow-xl shadow-blue-900/5 p-4 h-[320px] overflow-hidden">
                <div key={`card-${step}`} className="h-full animate-fade-slide">
                  {step === 0 && <ClassroomCard />}
                  {step === 1 && <BoardCard />}
                  {step === 2 && <TeacherOverviewCard />}
                </div>
              </div>

              <button
                type="button"
                onClick={nextStep}
                aria-label="ถัดไป"
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full border border-blue-100 bg-white text-slate-600 hover:text-blue-600 hover:border-blue-300 shadow-md shadow-blue-900/5 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* ท้ายหน้า */}
        <p className="relative z-10 text-xs text-slate-400 text-center">
          TEAMCLASS • ระบบจัดการชั้นเรียนและบอร์ดติดตามงานกลุ่ม
        </p>
      </aside>

      {/* ฝั่งขวา: ฟอร์ม Login */}
      <main className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-left">
            <Brand large/>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}