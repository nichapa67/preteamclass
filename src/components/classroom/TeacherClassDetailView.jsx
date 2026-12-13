import { useState } from 'react';
import AssignmentDetailView from '../assignments/AssignmentDetailView'; 
import GradesTab from './GradesTab'; 
import CreateAssignmentView from '../assignments/CreateAssignmentView';

import {
  MoreVertical,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ArrowDownAZ,
  ArrowUpAZ,
  Maximize,
  Pencil,
  RefreshCw,
  Bold,
  Italic,
  Underline,
  List,
  Eraser,
  Triangle,
  Film,
  Upload,
  Link as LinkIcon,
  Plus,
  Users
} from 'lucide-react';

const ACCENT = 'text-[#0AA2FF]';
const ACCENT_BG = 'bg-[#0AA2FF]';

const TABS = [
  { key: 'forum', label: 'ฟอรัม' },
  { key: 'classwork', label: 'งานในชั้นเรียน' },
  { key: 'people', label: 'บุคคล' },
  { key: 'grades', label: 'คะแนน' },
];

const CLASSWORK = [
  { id: 'w1', title: 'งาน', subtitle: 'งานเดี่ยว', soon: 'วันเสาร์ - 23:59', due: '25 ก.ค. 23:59', topic: 'ไม่มีหัวข้อ' },
  { id: 'w2', title: 'โปรเจค', subtitle: 'งานกลุ่ม 2 คน', soon: 'วันเสาร์ - 23:59', due: '25 ก.ค. 23:59', topic: 'ไม่มีหัวข้อ' },
];

const STUDENTS = [
  { id: 's1', name: 'ชื่อนักศึกษา', initial: 'P', bg: 'bg-purple-500' },
  { id: 's2', name: 'ชื่อนักศึกษา', initial: 'N', bg: 'bg-blue-500' },
  { id: 's3', name: 'ชื่อนักศึกษา', initial: 'A', bg: 'bg-pink-500' }
];

/* โพสต์ธรรมดา */
function PostCard({ post, instructor, avatar, avatarBg }) {
  const [comments, setComments] = useState(post.comments || []);
  const [isCommenting, setIsCommenting] = useState(false);
  const [draft, setDraft] = useState('');

  const submitComment = () => {
    const text = draft.trim();
    if (!text) return;
    setComments((prev) => [...prev, { id: `c${Date.now()}`, author: STUDENTS[0].name, text }]);
    setDraft('');
    setIsCommenting(false);
  };

  return (
    <div className="bg-[#F1F6FD] rounded-2xl overflow-hidden shadow-sm">
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-[48px] h-[48px] rounded-full flex items-center justify-center text-white text-[24px] ${avatarBg}`}>
              {avatar}
            </div>
            <div className="leading-tight">
              <p className="text-[17px] font-medium text-gray-900">{instructor}</p>
              <p className="text-[13px] text-gray-500">{post.date}</p>
            </div>
          </div>
          <button className="p-1 text-gray-700 hover:text-black rounded-full cursor-pointer" title="ตัวเลือก">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-4 text-[17px] text-gray-900 break-words">{post.text}</p>
      </div>

      {comments.length > 0 && (
        <div className="px-5 pb-3 space-y-2 border-t border-gray-300/70 pt-3">
          {comments.map((c) => (
            <div key={c.id} className="text-[14px]">
              <span className="font-medium text-gray-900">{c.author}</span>
              <span className="text-gray-700"> {c.text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="border-t border-gray-300/70 px-5 py-3">
        {isCommenting ? (
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitComment();
                if (e.key === 'Escape') setIsCommenting(false);
              }}
              placeholder="เพิ่มความคิดเห็น..."
              className="flex-1 h-[38px] px-4 rounded-full bg-white border border-gray-200 text-[14px] outline-none focus:border-[#0AA2FF]"
            />
            <button
              onClick={submitComment}
              className={`h-[38px] px-4 rounded-full ${ACCENT_BG} text-white text-[13px] font-semibold cursor-pointer hover:opacity-90`}
            >
              ส่ง
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsCommenting(true)}
            className={`flex items-center gap-2 ${ACCENT} text-[17px] font-medium cursor-pointer hover:opacity-80`}
          >
            <MessageSquare className="w-[26px] h-[26px]" />
            เพิ่มความคิดเห็น
          </button>
        )}
      </div>
    </div>
  );
}

/* โพสต์ประกาศงาน */
function AssignmentCard({ post, instructor, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-[#F1F6FD] rounded-2xl py-4 px-5 flex items-center justify-between cursor-pointer hover:brightness-95 transition-all shadow-sm"
    >
      <div className="flex items-center gap-4">
        <div className="w-[44px] h-[44px] rounded-full bg-gray-200 flex items-center justify-center shrink-0">
          <ClipboardList className="w-[22px] h-[22px] text-gray-700" />
        </div>
        <div className="leading-tight">
          <p className="text-[16px] text-gray-900 font-medium">
            {instructor} โพสต์งานใหม่แล้ว: {post.title}
          </p>
          <p className="text-[13px] text-gray-500 mt-0.5">{post.date}</p>
        </div>
      </div>
      <button 
        className="p-2 text-gray-600 hover:text-black rounded-full cursor-pointer" 
        title="ตัวเลือก"
        onClick={(e) => e.stopPropagation()}
      >
        <MoreVertical className="w-5 h-5" />
      </button>
    </div>
  );
}

/* กล่องสร้างประกาศใหม่ */
function CreateAnnouncementBox({ subject }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isExpanded) {
    return (
      <div className="flex items-center gap-6 mb-6">
        <button 
          onClick={() => setIsExpanded(true)}
          className="flex items-center gap-3 bg-[#C2E7FF] text-[#001D35] px-6 py-3 rounded-full hover:bg-[#A8DDFD] transition cursor-pointer font-medium shadow-sm"
        >
          <Pencil className="w-5 h-5" />
          <span className="text-[17px]">ประกาศใหม่</span>
        </button>
        
        <button className="flex items-center gap-2 text-[#0A56D1] font-medium hover:bg-blue-50 px-4 py-2.5 rounded-full transition cursor-pointer">
          <RefreshCw className="w-5 h-5" />
          <span className="text-[17px]">รีโพสต์</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mb-6">
      <div className="px-6 py-4 border-b border-gray-300">
        <h2 className="text-[22px] text-gray-900 font-normal">ประกาศ</h2>
      </div>

      <div className="p-6">
        <p className="text-[14px] text-gray-600 mb-2 font-medium">สำหรับ</p>
        <div className="flex items-center gap-4 mb-6">
          <button className="flex items-center justify-between w-[160px] h-[40px] px-3 bg-gray-50 border border-gray-200 rounded-md text-[14px] text-gray-700 hover:bg-gray-100 transition">
            <span className="truncate">{subject?.title || 'Subject'}...</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <button className="flex items-center gap-2 h-[40px] px-4 border border-gray-300 rounded-full text-[14px] text-[#0A56D1] font-medium hover:bg-gray-50 transition">
            <Users className="w-4 h-4" />
            นักเรียนทั้งหมด
          </button>
        </div>

        <div className="bg-gray-50 rounded-t-md border-b-2 border-[#0A56D1] pt-3 pb-2 px-4 mb-4">
          <textarea 
            autoFocus
            rows={5}
            placeholder="ประกาศบางสิ่งในชั้นเรียน"
            className="w-full bg-transparent outline-none resize-none text-[15px] text-gray-800 placeholder-blue-600"
          ></textarea>
          
          <div className="flex items-center gap-4 mt-2 text-gray-600">
            <button className="hover:text-black transition"><Bold className="w-[18px] h-[18px]" strokeWidth={2.5} /></button>
            <button className="hover:text-black transition"><Italic className="w-[18px] h-[18px]" strokeWidth={2.5} /></button>
            <button className="hover:text-black transition"><Underline className="w-[18px] h-[18px]" strokeWidth={2.5} /></button>
            <button className="hover:text-black transition"><List className="w-[18px] h-[18px]" strokeWidth={2.5} /></button>
            <button className="hover:text-black transition"><Eraser className="w-[18px] h-[18px]" strokeWidth={2.5} /></button>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition text-gray-700">
              <Triangle className="w-5 h-5" strokeWidth={2} />
            </button>
            <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition text-gray-700">
              <Film className="w-5 h-5" strokeWidth={2} />
            </button>
            <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition text-gray-700">
              <Upload className="w-5 h-5" strokeWidth={2} />
            </button>
            <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition text-gray-700">
              <LinkIcon className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsExpanded(false)}
              className="px-4 py-2 text-[#0A56D1] font-medium hover:bg-blue-50 rounded-md transition"
            >
              ยกเลิก
            </button>
            <div className="flex">
              <button 
                onClick={() => setIsExpanded(false)}
                className="px-6 py-2 bg-[#E0E0E0] text-gray-500 font-medium rounded-l-full hover:bg-gray-300 transition"
              >
                โพสต์
              </button>
              <button className="px-2 bg-[#E0E0E0] text-gray-500 border-l border-white rounded-r-full hover:bg-gray-300 transition flex items-center justify-center">
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* แท็บ 1: ฟอรัม (มุมมองอาจารย์) */
function ForumTab({ subject, onSeeAll, onAssignmentClick }) {
  const posts = [
    { type: 'assignment', id: 'a1', date: '9 ก.ค.', title: 'งาน' },
    { type: 'announcement', id: 'p1', date: '9 ก.ค.', text: 'ทดลองสร้างประกาศธรรมดา', comments: [] },
  ];

  return (
    <div className="max-w-[1000px] mx-auto px-6 py-8">
      <div
        className={`h-[200px] rounded-3xl bg-gradient-to-r ${subject.headerBg || 'from-blue-400 to-teal-400'} text-white px-10 py-8 flex flex-col`}
      >
        <div className="!m-0 !text-[48px] !leading-[1.3] !font-bold !text-white break-words">
          {subject.title}
        </div>
        <p className="!m-0 !text-[22px] !font-semibold !text-white">{subject.room}</p>
      </div>

      <div className="mt-8 flex flex-col md:flex-row gap-6 items-start">
        
        <div className="w-full md:w-[220px] shrink-0 flex flex-col gap-4">
          <div className="border border-gray-300 rounded-2xl p-4 bg-white">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[16px] font-medium text-gray-900 mt-1">รหัสชั้นเรียน</span>
              <button className="p-1 -mr-2 -mt-1 text-gray-600 hover:text-black rounded-full cursor-pointer">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-[28px] text-[#424242] font-normal tracking-wide">
                5vltr7xa
              </span>
              <button className="text-[#0AA2FF] hover:opacity-80 transition cursor-pointer p-1">
                <Maximize className="w-6 h-6" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          <div className="border-2 border-[#CBE8FB] rounded-2xl p-4 bg-white">
            <h3 className="text-[20px] font-bold text-black mb-2">เร็วๆ นี้</h3>
            <div className="space-y-1">
              {CLASSWORK.map((w) => (
                <p key={w.id} className="text-[12px] font-semibold text-gray-700">
                  {w.soon} - {w.title}
                </p>
              ))}
            </div>
            <div className="flex justify-end mt-2">
              <button
                onClick={onSeeAll}
                className={`${ACCENT} text-[13px] font-semibold hover:underline cursor-pointer`}
              >
                ดูทั้งหมด
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full">
          <CreateAnnouncementBox subject={subject} />

          <div className="space-y-4">
            {posts.map((p) => {
              if (p.type === 'assignment') {
                return (
                  <AssignmentCard
                    key={p.id}
                    post={p}
                    instructor={subject.instructor}
                    onClick={() => onAssignmentClick && onAssignmentClick(p)}
                  />
                );
              }
              return (
                <PostCard
                  key={p.id}
                  post={p}
                  instructor={subject.instructor}
                  avatar={subject.avatar}
                  avatarBg={subject.avatarBg || 'bg-teal-700'}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* แท็บ 2: งานในชั้นเรียน */
function ClassworkTab({ onAssignmentClick, onCreateClick }) { 
  const topics = ['ไม่มีหัวข้อ'];
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [isTopicOpen, setIsTopicOpen] = useState(false);
  const [collapsed, setCollapsed] = useState({});

  const visibleTopics = selectedTopic === 'all' ? topics : topics.filter((t) => t === selectedTopic);

  return (
    <div className="max-w-[900px] mx-auto px-6 py-8">
      
      {/* ผูกคำสั่ง onClick={onCreateClick} ไว้ที่ปุ่มสร้าง */}
      <div className="mb-8">
        <button 
          onClick={onCreateClick}
          className="flex items-center gap-2 bg-[#0AA2FF] text-white px-6 py-3.5 rounded-full font-bold text-[16px] hover:opacity-90 transition cursor-pointer shadow-sm"
        >
          <Plus className="w-6 h-6" strokeWidth={3} />
          สร้าง
        </button>
      </div>

      <div className="relative w-[310px] max-w-full">
        <button
          onClick={() => setIsTopicOpen((v) => !v)}
          className="w-full h-[68px] px-6 rounded-2xl border-2 border-[#CBE8FB] bg-white flex items-center justify-between text-[22px] text-gray-900 cursor-pointer hover:bg-gray-50"
        >
          <span>{selectedTopic === 'all' ? 'หัวข้อทั้งหมด' : selectedTopic}</span>
          <ChevronDown className={`w-6 h-6 text-[#1E2D4A] transition ${isTopicOpen ? 'rotate-180' : ''}`} />
        </button>

        {isTopicOpen && (
          <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 py-1 z-20">
            {['all', ...topics].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setSelectedTopic(t);
                  setIsTopicOpen(false);
                }}
                className={`w-full text-left px-6 py-3 text-[16px] hover:bg-gray-100 cursor-pointer ${
                  selectedTopic === t ? `font-bold ${ACCENT}` : 'text-gray-700'
                }`}
              >
                {t === 'all' ? 'หัวข้อทั้งหมด' : t}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibleTopics.map((topic) => {
        const items = CLASSWORK.filter((w) => w.topic === topic);
        const isCollapsed = collapsed[topic];
        return (
          <div key={topic} className="mt-8">
            <button
              onClick={() => setCollapsed((prev) => ({ ...prev, [topic]: !prev[topic] }))}
              className="w-full flex items-center justify-between pb-2 border-b border-gray-500 cursor-pointer"
            >
              <h2 className="text-[26px] text-gray-900">{topic}</h2>
              {isCollapsed ? (
                <ChevronDown className="w-6 h-6 text-[#1E2D4A]" />
              ) : (
                <ChevronUp className="w-6 h-6 text-[#1E2D4A]" />
              )}
            </button>

            {!isCollapsed &&
              items.map((w) => (
                <div
                  key={w.id}
                  onClick={() => onAssignmentClick && onAssignmentClick(w)}
                  className="flex items-center gap-3 py-2 border-b border-gray-400 hover:bg-gray-50 transition cursor-pointer"
                >
                  <div className="w-[40px] h-[40px] rounded-full bg-[#1E2D4A] flex items-center justify-center shrink-0">
                    <ClipboardList className="w-[22px] h-[22px] text-white" />
                  </div>
                  <div className="flex-1 min-w-0 leading-tight">
                    <p className="text-[24px] text-gray-900 truncate">{w.title}</p>
                    <p className="text-[13px] text-gray-700">{w.subtitle}</p>
                  </div>
                  <p className="text-[20px] text-gray-900 whitespace-nowrap">ครบกำหนด {w.due}</p>
                  <button 
                    className="p-1 text-[#1E2D4A] hover:text-black rounded-full cursor-pointer" 
                    title="ตัวเลือก"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              ))}
          </div>
        );
      })}
    </div>
  );
}

/* แท็บ 3: บุคคล */
function PeopleTab({ subject }) {
  const [sortAsc, setSortAsc] = useState(true);

  const students = [...STUDENTS].sort((a, b) =>
    sortAsc ? a.name.localeCompare(b.name, 'th') : b.name.localeCompare(a.name, 'th')
  );

  return (
    <div className="max-w-[760px] mx-auto px-6 py-8">
      <h2 className="text-[34px] text-gray-900 pb-1 border-b border-gray-500">อาจารย์</h2>
      <div className="flex items-center gap-4 py-3 border-b border-gray-500">
        <div
          className={`w-[40px] h-[40px] rounded-full flex items-center justify-center text-white text-[22px] ${
            subject.avatarBg || 'bg-blue-500'
          }`}
        >
          {subject.avatar}
        </div>
        <span className="text-[18px] text-gray-900">{subject.instructor}</span>
      </div>

      <div className="mt-12">
        <div className="flex items-end justify-between pb-1 border-b border-gray-500">
          <div className="flex items-center gap-2">
            <h2 className="text-[34px] text-gray-900">นักเรียน</h2>
            <button
              onClick={() => setSortAsc((v) => !v)}
              className="text-[#1E2D4A] hover:text-black cursor-pointer"
              title={sortAsc ? 'เรียง ก-ฮ' : 'เรียง ฮ-ก'}
            >
              {sortAsc ? <ArrowDownAZ className="w-7 h-7" /> : <ArrowUpAZ className="w-7 h-7" />}
            </button>
          </div>
          <span className="text-[15px] text-gray-900 mb-1">นักเรียน {students.length} คน</span>
        </div>

        {students.map((s) => (
          <div key={s.id} className="flex items-center gap-4 py-3">
            <div
              className={`w-[34px] h-[34px] rounded-full flex items-center justify-center text-white text-[18px] ${s.bg}`}
            >
              {s.initial}
            </div>
            <span className="text-[15px] text-gray-900">{s.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TeacherClassDetailView({ subject }) {
  const [activeTab, setActiveTab] = useState('forum');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  
  // สร้าง State สำหรับหน้าสร้างงาน
  const [isCreating, setIsCreating] = useState(false);

  // ถ้า State เป็น true ให้โชว์ Component สร้างงาน
  if (isCreating) {
    return <CreateAssignmentView onCancel={() => setIsCreating(false)} />;
  }

  if (selectedAssignment) {
    return (
      <AssignmentDetailView 
        assignment={selectedAssignment} 
        onBack={() => setSelectedAssignment(null)} 
      />
    );
  }

  return (
    <div className="w-full min-h-full bg-white">
      <div className="border-b border-gray-200 bg-white px-8 sticky top-0 z-10">
        <div className="flex gap-[40px]">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative py-4 text-[17px] cursor-pointer transition ${
                  isActive ? `font-bold ${ACCENT}` : 'text-gray-900 hover:text-gray-600'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className={`absolute left-0 right-0 bottom-[6px] h-[4px] rounded-full ${ACCENT_BG}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'forum' && (
        <ForumTab 
          subject={subject} 
          onSeeAll={() => setActiveTab('classwork')} 
          onAssignmentClick={(post) => setSelectedAssignment(post)} 
        />
      )}
      
      {activeTab === 'classwork' && (
        <ClassworkTab 
          onAssignmentClick={(work) => setSelectedAssignment(work)} 
          onCreateClick={() => setIsCreating(true)} 
        />
      )}

      {activeTab === 'people' && (
        <PeopleTab subject={subject} />
      )}

      {activeTab === 'grades' && (
        <GradesTab />
      )}
    </div>
  );
}