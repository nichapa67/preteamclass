import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import CalendarView from '../tools/CalendarView';
import FilterPanel from './FilterPanel';
import MindMapView from '../tools/MindMapView';
import AddCard from './AddCard';
import { MEMBERS, PRIORITIES, formatDueDate } from '../../lib/boardConstants';
import CardDetail from './CardDetail';
import TimelineView from '../tools/TimelineView';
import BoardGroupSidebar from './BoardGroupSidebar';
import {
  ArrowLeft,
  Filter,
  Share2,
  Plus,
  ChevronDown,
  ChevronUp,
  X,
  Trash2,
  Copy,
  Link2,
  LayoutGrid,
  Calendar,
  GitBranch,
  Users,
  FileText,
  Check,
  Upload,
  AlertTriangle, 
  CheckCircle2,
  GanttChart,
} from 'lucide-react';

const VIEW_OPTIONS = [
  { key: 'กระดาน', label: 'กระดาน', icon: LayoutGrid },
  { key: 'ไทม์ไลน์', label: 'ไทม์ไลน์', icon: GanttChart },
  { key: 'ปฏิทิน', label: 'ปฏิทิน', icon: Calendar },
  { key: 'แผนที่ความคิด', label: 'แผนที่ความคิด', icon: GitBranch },
];

const AVATAR_COLORS = [
  'bg-sky-400 text-white',
  'bg-violet-500 text-white',
  'bg-rose-400 text-white',
  'bg-amber-300 text-slate-900',
  'bg-emerald-500 text-white',
];

const GROUP_CODE = 'ASDF31';

// แปลงวันที่ dd/mm/yyyy เป็น yyyy-mm-dd สำหรับ <input type="date">
function parseToISODate(dateStr) {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const match = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (!match) return '';
  const [, d, m, y] = match;
  let year = Number(y);
  if (year < 100) year += 2000;
  if (year > 2400) year -= 543; // กรณีเป็นปี พ.ศ.
  return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

function formatToDDMMYYYY(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export default function TrelloBoardView({ assignment, onBack }) {
  const [isBoardSidebarOpen, setIsBoardSidebarOpen] = useState(
    () => window.innerWidth >= 768
  );

  // บนมือถือ: เปิดไว้เฉพาะ 'todo' คอลัมน์อื่นพับไว้ | บนจอใหญ่: เปิดทั้งหมด
  const [collapsedCols, setCollapsedCols] = useState(() =>
    window.innerWidth < 768 ? { doing: true, done: true } : {}
  );

  useEffect(() => {
    const handleResize = () => {
      const isDesktop = window.innerWidth >= 768;
      setIsBoardSidebarOpen(isDesktop);
      setCollapsedCols(isDesktop ? {} : { doing: true, done: true });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleColumn = (colId) => {
    setCollapsedCols((prev) => ({ ...prev, [colId]: !prev[colId] }));
  };

  // ดึง id สมาชิกจาก MEMBERS เพื่อให้ซิงค์กับ boardConstants และแถบด้านซ้าย
  const m0 = MEMBERS[0]?.id;
  const m1 = MEMBERS[1]?.id || m0;
  const m2 = MEMBERS[2]?.id || m1;

  const [columns, setColumns] = useState([
    {
      id: 'todo',
      title: 'สิ่งที่ต้องทำ',
      cards: [
        {
          id: 't1',
          title: 'ออกแบบ Test Case ระบบล็อกอิน',
          priority: 'urgent',
          dueDate: '2026-07-21',
          assignees: m0 ? [m0] : [],
        },
        {
          id: 't2',
          title: 'เตรียมสไลด์นำเสนอ',
          dueDate: '2026-07-23',
          assignees: m2 ? [m2] : [],
        },
        {
          id: 't3',
          title: 'Test API การส่งงาน',
          assignees: m1 ? [m1] : [],
        },
      ],
    },
    {
      id: 'doing',
      title: 'กำลังทำ',
      cards: [
        {
          id: 'd1',
          title: 'สรุปรายงานบทที่ 8',
          priority: 'normal',
          dueDate: '2026-07-22',
          assignees: m1 ? [m1] : [],
        },
      ],
    },
    {
      id: 'done',
      title: 'เสร็จ',
      cards: [
        {
          id: 'f1',
          title: 'ออกแบบ Database',
          dueDate: '2026-07-18',
          assignees: m0 ? [m0] : [],
        },
      ],
    },
  ]);

  // สมาชิกในกลุ่ม
  const [groupMembers, setGroupMembers] = useState([
    { id: 'gm1', name: 'Nanthicha Yada', initial: 'N', bg: 'bg-amber-300 text-slate-900', role: 'สมาชิก' },
    { id: 'gm2', name: 'Nichapa Somsiri', initial: 'C', bg: 'bg-emerald-500 text-white', role: 'สมาชิก' },
  ]);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
  const [currentView, setCurrentView] = useState('กระดาน');

  const [filters, setFilters] = useState({
    members: [],
    priorities: [],
    dueDate: '',
  });

  const activeFilterCount =
    filters.members.length + filters.priorities.length + (filters.dueDate ? 1 : 0);

  const matchesFilter = (card) => {
    if (filters.members.length > 0) {
      const hasMember = card.assignees?.some((id) => filters.members.includes(id));
      if (!hasMember) return false;
    }
    if (filters.priorities.length > 0) {
      if (!card.priority || !filters.priorities.includes(card.priority)) return false;
    }
    if (filters.dueDate) {
      if (card.dueDate !== filters.dueDate) return false;
    }
    return true;
  };

  // วันกำหนดส่งของกลุ่ม
  const [groupDueDate, setGroupDueDate] = useState(() =>
    parseToISODate(assignment?.dueDate)
  );

  // ไฟล์งานทั้งหมด
  const [files, setFiles] = useState(() =>
    assignment?.files?.length ? assignment.files : ['ไฟล์งานที่ 1.pdf']
  );
  const groupFileInputRef = useRef(null);
  const [copiedType, setCopiedType] = useState(null); // 'code' | 'link' | null

  const inviteLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/join/${GROUP_CODE}`
      : `https://teamclass.app/join/${GROUP_CODE}`;

  const [addCardColumnId, setAddCardColumnId] = useState(null);
  const handleSubmitCard = (card) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === addCardColumnId ? { ...col, cards: [...col.cards, card] } : col
      )
    );
    setAddCardColumnId(null);
  };

  const [openCard, setOpenCard] = useState(null); // { columnId, cardId }
  const openColumn = columns.find((c) => c.id === openCard?.columnId);
  const openCardData = openColumn?.cards.find((c) => c.id === openCard?.cardId);

  const handleSaveCard = (updated) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === openCard.columnId
          ? { ...col, cards: col.cards.map((c) => (c.id === updated.id ? updated : c)) }
          : col
      )
    );
    setOpenCard(null);
  };

  // ลากการ์ดเพื่อย้ายสถานะ HTML5 Drag & Drop
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  // เช็กว่าการ์ดนี้ยังมีงานที่ต้องทำเสร็จก่อนมั้ย
  const getIncompleteBlockers = (cols, targetCardId) => {
    const doneCol = cols.find((c) => c.id === 'done');
    const doneIds = new Set(doneCol ? doneCol.cards.map((c) => c.id) : []);

    const flatCards = cols.flatMap((c) => c.cards);
    const targetCard = flatCards.find((c) => c.id === targetCardId);
    if (!targetCard) return [];

    const blockerIds = new Set(targetCard.dependencies?.blockedBy || []);

    // กรณีตั้งค่าจากอีกฝั่งว่า "ทำต่อจากนี้ (blocks)" มายังการ์ดนี้
    flatCards.forEach((c) => {
      if (c.dependencies?.blocks?.includes(targetCardId)) {
        blockerIds.add(c.id);
      }
    });

    return Array.from(blockerIds)
      .filter((id) => !doneIds.has(id))
      .map((id) => flatCards.find((c) => c.id === id))
      .filter(Boolean);
  };

  const moveCard = (fromColId, toColId, cardId, beforeCardId = null) => {
    if (fromColId !== toColId && (toColId === 'doing' || toColId === 'done')) {
      const blockers = getIncompleteBlockers(columns, cardId);
      if (blockers.length > 0) {
        showNotice({
          type: 'warning',
          title: 'ยังไม่สามารถย้ายการ์ดนี้ได้',
          message: 'เนื่องจากมีงานที่ต้องทำให้เสร็จก่อน:',
          items: blockers.map((b) => b.title),
        });
        return;
      }
    }

    setColumns((prev) => {
      const card = prev.find((c) => c.id === fromColId)?.cards.find((c) => c.id === cardId);
      if (!card) return prev;
      return prev
        .map((col) =>
          col.id === fromColId ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) } : col
        )
        .map((col) => {
          if (col.id !== toColId) return col;
          const cards = [...col.cards];
          const idx = beforeCardId ? cards.findIndex((c) => c.id === beforeCardId) : -1;
          if (idx === -1) cards.push(card);
          else cards.splice(idx, 0, card);
          return { ...col, cards };
        });
    });
  };

  const endDrag = () => {
    setDragging(null);
    setDragOver(null);
  };

  const handleDrop = (e, toColId, beforeCardId = null) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragging) moveCard(dragging.fromColumnId, toColId, dragging.cardId, beforeCardId);
    endDrag();
  };

  // เพิ่มคอลัมน์ใหม่
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const boardScrollRef = useRef(null);

  const closeAddList = () => {
    setIsAddingList(false);
    setNewListTitle('');
  };

  const handleAddList = () => {
    const title = newListTitle.trim();
    if (!title) return;
    setColumns((prev) => [...prev, { id: `col-${Date.now()}`, title, cards: [] }]);
    setNewListTitle('');
    requestAnimationFrame(() => {
      const el = boardScrollRef.current;
      if (el) el.scrollTo({ left: el.scrollWidth, top: el.scrollHeight, behavior: 'smooth' });
    });
  };

  // ลบลิสต์รายการ
  const [deleteListTarget, setDeleteListTarget] = useState(null);

  const [notice, setNotice] = useState(null);
  const showNotice = (payload) => setNotice(payload);

  const handleConfirmDeleteList = () => {
    if (!deleteListTarget) return;
    setColumns((prev) => prev.filter((col) => col.id !== deleteListTarget.id));
    setCollapsedCols((prev) => {
      const next = { ...prev };
      delete next[deleteListTarget.id];
      return next;
    });
    if (openCard?.columnId === deleteListTarget.id) setOpenCard(null);
    if (addCardColumnId === deleteListTarget.id) setAddCardColumnId(null);
    setDeleteListTarget(null);
  };

  const handleGroupFileChange = (e) => {
    const selected = Array.from(e.target.files || []).map((f) => f.name);
    if (selected.length > 0) {
      setFiles((prev) => [...prev, ...selected]);
    }
    e.target.value = '';
  };

  const handleDeleteFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddMember = () => {
    const name = newMemberName.trim();
    if (!name) return;
    const initial = name.charAt(0).toUpperCase();
    const bg = AVATAR_COLORS[groupMembers.length % AVATAR_COLORS.length];
    setGroupMembers((prev) => [
      ...prev,
      { id: `gm-${Date.now()}`, name, initial, bg, role: 'สมาชิก' },
    ]);
    setNewMemberName('');
    setIsAddingMember(false);
  };

  const handleRoleChange = (memberId, nextRole) => {
    setGroupMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: nextRole } : m))
    );
  };

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedType((prev) => (prev === type ? null : prev));
    }, 2000);
  };

  const boardTitle = assignment
    ? assignment.title.replace('ชื่องาน : ', '')
    : 'Software Testing';

  const activeViewObj = VIEW_OPTIONS.find((v) => v.key === currentView) || VIEW_OPTIONS[0];
  const ActiveViewIcon = activeViewObj.icon;

  const allCards = columns.flatMap((col) =>
    col.cards.map((c) => ({ ...c, columnId: col.id, columnTitle: col.title }))
  );

  return (
    <div className="w-full h-full min-h-0 bg-[#F8FBFF] font-sans select-none flex flex-col relative overflow-hidden">
      {/* TOP BAR */}
      <div className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        {/* ฝั่งซ้าย: ปุ่มย้อนกลับ + ชื่อบอร์ด + Dropdown มุมมอง */}
        <div className="flex items-center gap-3 min-w-0">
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
              {boardTitle}
            </h2>
            {assignment?.subject && (
              <p className="text-xs text-slate-500 truncate m-0">{assignment.subject}</p>
            )}
          </div>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block shrink-0" />

          {/* ปุ่ม Dropdown มุมมอง */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
              className="h-9 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-700 text-xs sm:text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <ActiveViewIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{currentView}</span>
              <ChevronDown className="w-4 h-4 opacity-70" />
            </button>

            {isViewDropdownOpen && (
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-1.5 z-50 border border-slate-200/80 overflow-hidden">
                {VIEW_OPTIONS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setCurrentView(key);
                      setIsViewDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm flex items-center gap-2.5 transition cursor-pointer ${
                      currentView === key
                        ? 'font-semibold text-blue-600 bg-blue-50/80'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ฝั่งขวา: สมาชิก + Filter + แชร์ */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center -space-x-2 mr-1">
            {groupMembers.slice(0, 4).map((m) => (
              <div
                key={m.id}
                title={m.name}
                className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold shadow-2xs ${m.bg}`}
              >
                {m.initial}
              </div>
            ))}
            {groupMembers.length > 4 && (
              <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[11px] font-bold text-slate-600 shadow-2xs">
                +{groupMembers.length - 4}
              </div>
            )}
          </div>

          {/* ปุ่ม Filter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFilterModalOpen(!isFilterModalOpen)}
              className={`h-9 px-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-1.5 transition cursor-pointer ${
                isFilterModalOpen || activeFilterCount > 0
                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">ตัวกรอง</span>
              {activeFilterCount > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {isFilterModalOpen && (
              <FilterPanel
                filters={filters}
                onChange={setFilters}
                onClose={() => setIsFilterModalOpen(false)}
              />
            )}
          </div>

          {/* ปุ่มแชร์ */}
          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="h-9 w-9 sm:w-auto sm:px-4 bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center justify-center gap-1.5 text-white text-xs sm:text-sm font-semibold cursor-pointer transition shadow-xs shadow-blue-600/20"
            title="แชร์"
            aria-label="แชร์"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">แชร์</span>
          </button>
        </div>
      </div>

      {/* BODY */}
      {currentView === 'ปฏิทิน' ? (
        <CalendarView />
      ) : currentView === 'แผนที่ความคิด' ? (
        <MindMapView />
      ) : currentView === 'ไทม์ไลน์' ? (
        <TimelineView
          columns={columns}
          onCardClick={(columnId, cardId) => setOpenCard({ columnId, cardId })}
        />
      ) : (
        <div className="flex-1 min-h-0 p-3 sm:p-4 flex flex-col md:flex-row gap-3 md:gap-4 overflow-hidden">
          {/* เมนูกลุ่ม + ความคืบหน้าสมาชิก */}
          <BoardGroupSidebar
            isOpen={isBoardSidebarOpen}
            setIsOpen={setIsBoardSidebarOpen}
            columns={columns}
            dueDate={groupDueDate ? formatToDDMMYYYY(groupDueDate) : ''}
            onOpenGroupInfo={() => setIsGroupModalOpen(true)}
            onAttachFile={(newFiles) => setFiles((prev) => [...prev, ...newFiles])}
            onSubmitWork={() =>
              showNotice({
                type: 'success',
                title: 'ส่งงานเรียบร้อยแล้ว',
                message: `ส่งงาน "${boardTitle}" เข้าสู่ระบบสำเร็จแล้ว`,
              })}
          />

          {/* BOARD AREA */}
          <div
            ref={boardScrollRef}
            className="flex-1 min-w-0 min-h-0 rounded-2xl bg-slate-100/60 border border-slate-200/80 overflow-y-auto md:overflow-x-auto md:overflow-y-hidden"
          >
            <div className="w-full md:w-max md:min-w-full md:h-full p-3 sm:p-4">
              <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-stretch md:items-start md:h-full">
                {columns.map((col) => {
                  const isCollapsed = Boolean(collapsedCols[col.id]);
                  const visibleCards = col.cards.filter(matchesFilter);
                  return (
                    <div
                      key={col.id}
                      onDragOver={(e) => {
                        if (!dragging) return;
                        e.preventDefault();
                        setDragOver({ columnId: col.id, cardId: null });
                      }}
                      onDrop={(e) => handleDrop(e, col.id)}
                      className={`w-full md:w-72 md:max-h-full bg-white/90 border border-slate-200/80 rounded-2xl p-3 shrink-0 flex flex-col shadow-2xs transition ${
                        dragging && dragOver?.columnId === col.id
                          ? 'ring-2 ring-blue-500 bg-blue-50/30'
                          : ''
                      }`}
                    >
                      {/* หัวคอลัมน์ */}
                      <div
                        onClick={() => toggleColumn(col.id)}
                        className={`flex items-center justify-between px-1 shrink-0 cursor-pointer ${
                          isCollapsed ? 'mb-0' : 'mb-3'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <h4 className="text-slate-900 text-sm font-bold m-0 truncate">
                            {col.title}
                          </h4>
                          <span className="min-w-6 h-6 px-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold flex items-center justify-center shrink-0">
                            {visibleCards.length}
                          </span>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteListTarget(col);
                            }}
                            className="w-7 h-7 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition cursor-pointer shrink-0"
                            title="ลบลิสต์รายการ"
                            aria-label="ลบลิสต์รายการ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleColumn(col.id);
                            }}
                            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
                            aria-label={isCollapsed ? 'ขยายลิสต์' : 'พับลิสต์'}
                          >
                            {isCollapsed ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* รายการการ์ด */}
                      {!isCollapsed && (
                        <>
                          <div className="space-y-2 mb-2.5 flex-1 min-h-0 md:overflow-y-auto pr-0.5 [scrollbar-width:thin]">
                            {visibleCards.length === 0 && activeFilterCount > 0 ? (
                              <div className="py-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                                ไม่พบงานที่ตรงกับตัวกรอง
                              </div>
                            ) : (
                              visibleCards.map((card) => (
                                <div
                                  key={card.id}
                                  draggable
                                  onDragStart={(e) => {
                                    e.dataTransfer.effectAllowed = 'move';
                                    e.dataTransfer.setData('text/plain', card.id);
                                    setDragging({ cardId: card.id, fromColumnId: col.id });
                                  }}
                                  onDragEnd={endDrag}
                                  onDragOver={(e) => {
                                    if (!dragging) return;
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setDragOver({ columnId: col.id, cardId: card.id });
                                  }}
                                  onDrop={(e) => handleDrop(e, col.id, card.id)}
                                  onClick={() => setOpenCard({ columnId: col.id, cardId: card.id })}
                                  className={`bg-white border border-slate-200/90 hover:border-blue-300 hover:shadow-sm rounded-xl p-3 text-sm text-slate-800 cursor-grab active:cursor-grabbing transition ${
                                    dragging?.cardId === card.id ? 'opacity-40' : ''
                                  } ${
                                    dragging &&
                                    dragOver?.cardId === card.id &&
                                    dragging.cardId !== card.id
                                      ? 'border-t-2 border-t-blue-500'
                                      : ''
                                  }`}
                                >
                                  <div className="font-medium break-words leading-snug">
                                    {card.title}
                                  </div>

                                  {(card.priority ||
                                    card.dueDate ||
                                    card.assignees?.length > 0 ||
                                    card.subtasks?.length > 0 ||
                                    (card.dependencies?.blockedBy?.length || 0) +
                                      (card.dependencies?.blocks?.length || 0) +
                                      (card.dependencies?.related?.length || 0) >
                                      0) && (
                                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                                      {card.priority && (
                                        <span
                                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                            card.priority === 'urgent'
                                              ? 'bg-rose-50 text-rose-600 border border-rose-200/70'
                                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                                          }`}
                                        >
                                          {PRIORITIES[card.priority]}
                                        </span>
                                      )}
                                      {card.dueDate && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-medium">
                                          <Calendar className="w-3 h-3" />
                                          {formatDueDate(card.dueDate)}
                                        </span>
                                      )}
                                      {card.subtasks?.length > 0 && (
                                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                                          งานย่อย {card.subtasks.filter((s) => s.done).length}/
                                          {card.subtasks.length}
                                        </span>
                                      )}
                                      {(() => {
                                        const depCount =
                                          (card.dependencies?.blockedBy?.length || 0) +
                                          (card.dependencies?.blocks?.length || 0) +
                                          (card.dependencies?.related?.length || 0);
                                        return depCount > 0 ? (
                                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 text-[11px] font-medium">
                                            <Link2 className="w-3 h-3" />
                                            {depCount} เชื่อมโยง
                                          </span>
                                        ) : null;
                                      })()}
                                      {card.assignees?.map((id) => {
                                        const m = MEMBERS.find((x) => x.id === id);
                                        return m ? (
                                          <span
                                            key={id}
                                            className="inline-flex items-center gap-1 pl-0.5 pr-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium"
                                          >
                                            <span
                                              className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-slate-900 ${m.bg}`}
                                            >
                                              {m.initial}
                                            </span>
                                            <span>{m.name || m.initial}</span>
                                          </span>
                                        ) : null;
                                      })}
                                    </div>
                                  )}
                                </div>
                              ))
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setAddCardColumnId(col.id)}
                            className="w-full h-9 shrink-0 rounded-xl flex items-center justify-center gap-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50/70 text-xs font-medium cursor-pointer transition"
                          >
                            <Plus className="w-4 h-4" />
                            <span>เพิ่มการ์ด</span>
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}

                {/* เพิ่มลิสต์ใหม่ */}
                {isAddingList ? (
                  <div className="w-full md:w-72 bg-white border border-slate-200/80 rounded-2xl p-3 shrink-0 flex flex-col gap-2.5 shadow-xs">
                    <input
                      autoFocus
                      value={newListTitle}
                      onChange={(e) => setNewListTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddList();
                        if (e.key === 'Escape') closeAddList();
                      }}
                      placeholder="กรอกชื่อลิสต์..."
                      className="w-full h-10 px-3 rounded-xl border border-blue-500 bg-white text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 select-text"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddList}
                        disabled={!newListTitle.trim()}
                        className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer transition"
                      >
                        เพิ่มลิสต์
                      </button>
                      <button
                        type="button"
                        onClick={closeAddList}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer transition"
                        title="ยกเลิก"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsAddingList(true)}
                    className="w-full md:w-64 h-12 bg-white/80 hover:bg-white border border-dashed border-slate-300 hover:border-blue-400 rounded-2xl shrink-0 text-slate-600 hover:text-blue-600 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่มลิสต์รายการ</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {addCardColumnId && (
        <AddCard
          columnTitle={columns.find((c) => c.id === addCardColumnId)?.title}
          allCards={allCards}
          onCancel={() => setAddCardColumnId(null)}
          onSubmit={handleSubmitCard}
        />
      )}

      {openCardData && (
        <CardDetail
          columnTitle={openColumn.title}
          card={openCardData}
          allCards={allCards}
          onCancel={() => setOpenCard(null)}
          onSave={handleSaveCard}
        />
      )}

      {/* GROUP INFO MODAL */}
      {isGroupModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => {
              setIsGroupModalOpen(false);
              setIsAddingMember(false);
              setNewMemberName('');
            }}
          >
            <div
              className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 m-0">ข้อมูลกลุ่ม</h3>
                    <p className="text-sm text-slate-500 mt-0.5 m-0">{boardTitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsGroupModalOpen(false);
                    setIsAddingMember(false);
                    setNewMemberName('');
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* สมาชิกในกลุ่ม */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-700">
                      สมาชิกในกลุ่ม ({groupMembers.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsGroupModalOpen(false);
                        setIsShareModalOpen(true);
                      }}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer transition"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>เชิญผ่านลิงก์/รหัส</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {groupMembers.map((m) => (
                      <div
                        key={m.id}
                        title={m.name}
                        className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80"
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${m.bg}`}
                        >
                          {m.initial}
                        </div>
                        <span className="text-xs font-medium text-slate-700">{m.name}</span>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => setIsAddingMember((prev) => !prev)}
                      className={`w-9 h-9 rounded-full border border-dashed flex items-center justify-center transition cursor-pointer ${
                        isAddingMember
                          ? 'bg-blue-50 text-blue-600 border-blue-400'
                          : 'bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border-slate-300'
                      }`}
                      title="เพิ่มสมาชิก"
                      aria-label="เพิ่มสมาชิก"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* ช่องเพิ่มสมาชิกแบบ Inline */}
                  {isAddingMember && (
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        autoFocus
                        type="text"
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddMember();
                          if (e.key === 'Escape') {
                            setIsAddingMember(false);
                            setNewMemberName('');
                          }
                        }}
                        placeholder="กรอกอีเมลสมาชิกที่ต้องการเพิ่ม..."
                        className="flex-1 h-9 px-3 rounded-xl border border-blue-400 bg-white text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:ring-4 focus:ring-blue-500/10 select-text"
                      />
                      <button
                        type="button"
                        onClick={handleAddMember}
                        disabled={!newMemberName.trim()}
                        className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer transition shrink-0"
                      >
                        เพิ่ม
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingMember(false);
                          setNewMemberName('');
                        }}
                        className="w-9 h-9 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition shrink-0"
                        aria-label="ยกเลิก"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* ตั้งค่าวันกำหนดส่ง */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                    วันกำหนดส่ง
                  </label>
                  <div className="relative">
                    <div className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm flex items-center justify-between pointer-events-none">
                      <span className={groupDueDate ? 'text-slate-900 font-medium' : 'text-slate-400'}>
                        {groupDueDate ? formatToDDMMYYYY(groupDueDate) : 'dd/mm/yyyy'}
                      </span>
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                    </div>
                    <input
                      type="date"
                      value={groupDueDate}
                      onChange={(e) => setGroupDueDate(e.target.value)}
                      onClick={(e) => e.target.showPicker?.()}
                      aria-label="ตั้งค่าวันกำหนดส่ง"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* ไฟล์งานทั้งหมด */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-semibold text-slate-700 m-0">
                      ไฟล์งานทั้งหมด ({files.length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => groupFileInputRef.current?.click()}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>เพิ่มไฟล์</span>
                    </button>
                    <input
                      ref={groupFileInputRef}
                      type="file"
                      multiple
                      hidden
                      onChange={handleGroupFileChange}
                    />
                  </div>

                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {files.map((file, idx) => (
                      <div
                        key={`${file}-${idx}`}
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
                          onClick={() => handleDeleteFile(idx)}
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

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsGroupModalOpen(false);
                    setIsAddingMember(false);
                    setNewMemberName('');
                  }}
                  className="h-10 px-5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white text-sm font-semibold cursor-pointer transition shadow-xs shadow-blue-600/20"
                >
                  เสร็จสิ้น
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* SHARE MODAL */}
      {isShareModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setIsShareModalOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 m-0">เชิญสมาชิกเข้ากลุ่ม</h3>
                    <p className="text-sm text-slate-500 mt-0.5 m-0">
                      แชร์รหัสกลุ่มหรือลิงก์ให้เพื่อนร่วมทีมเข้าร่วมบอร์ดนี้
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {/* รหัสกลุ่ม */}
                <div>
                  <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                    รหัสกลุ่ม
                  </span>
                  <div className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-4 flex items-center justify-between gap-2">
                    <span className="text-slate-900 font-bold text-base tracking-wider">
                      {GROUP_CODE}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(GROUP_CODE, 'code')}
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition shrink-0"
                    >
                      {copiedType === 'code' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-600">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>คัดลอกรหัส</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* ลิงก์เชิญเข้ากลุ่ม */}
                <div>
                  <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                    ลิงก์เชิญเข้ากลุ่ม
                  </span>
                  <div className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-slate-700 text-xs sm:text-sm truncate select-text">
                        {inviteLink}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(inviteLink, 'link')}
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition shrink-0"
                    >
                      {copiedType === 'link' ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-600">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>คัดลอกลิงก์</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs mt-1.5 m-0">
                    ใครก็ตามที่มีรหัสหรือลิงก์นี้สามารถเข้าร่วมเป็นสมาชิกในกลุ่มได้
                  </p>
                </div>

                {/* รายชื่อสมาชิก */}
                <div>
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2.5">
                    <span>สมาชิกกลุ่ม ({groupMembers.length})</span>
                    <span>สิทธิ์การใช้งาน</span>
                  </div>
                  <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
                    {groupMembers.map((m) => (
                      <div key={m.id} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${m.bg}`}
                          >
                            {m.initial}
                          </div>
                          <span className="text-sm font-medium text-slate-800 truncate">
                            {m.name}
                          </span>
                        </div>
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value)}
                          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-2.5 py-1.5 rounded-lg outline-none focus:border-blue-500 cursor-pointer shrink-0"
                        >
                          <option value="สมาชิก">สมาชิก</option>
                          <option value="แอดมิน">แอดมิน</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  className="h-10 px-5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white text-sm font-semibold cursor-pointer transition shadow-xs shadow-blue-600/20"
                >
                  เสร็จสิ้น
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* DELETE LIST CONFIRM MODAL */}
      {deleteListTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setDeleteListTarget(null)}
          >
            <div
              className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 m-0">
                    ยืนยันการลบลิสต์?
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 m-0 leading-relaxed">
                    คุณต้องการลบลิสต์{' '}
                    <span className="font-semibold text-slate-800">
                      "{deleteListTarget.title}"
                    </span>
                    {deleteListTarget.cards.length > 0 && (
                      <>
                        {' '}พร้อมการ์ดงานทั้งหมด{' '}
                        <span className="font-semibold text-rose-600">
                          {deleteListTarget.cards.length} ใบ
                        </span>
                      </>
                    )}{' '}
                    หรือไม่?
                  </p>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteListTarget(null)}
                  className="h-9 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteList}
                  className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-xs shadow-rose-600/20 transition cursor-pointer"
                >
                  ลบลิสต์
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* NOTICE POPUP MODAL */}
      {notice &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setNotice(null)}
          >
            <div
              className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 text-center space-y-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mx-auto ${
                    notice.type === 'success'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {notice.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 m-0">
                    {notice.title}
                  </h3>
                  <p className="text-left text-sm text-slate-500 mt-1 m-0 leading-relaxed">
                    {notice.message}
                  </p>
                </div>

                {notice.items?.length > 0 && (
                  <ul className="text-left text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1.5 m-0 list-disc list-inside">
                    {notice.items.map((item, idx) => (
                      <li key={`${item}-${idx}`} className="font-medium">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex justify-center">
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className={`h-9 px-6 rounded-xl text-white text-sm font-semibold shadow-xs transition cursor-pointer ${
                    notice.type === 'success'
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                  }`}
                >
                  ตกลง
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}