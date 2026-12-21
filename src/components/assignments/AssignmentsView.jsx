import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  User,
  Calendar,
  ChevronRight,
  FolderKanban,
  FileText,
  X,
  Info,
} from 'lucide-react';
import TrelloBoardView from '../board/TrelloBoardView';
import AssignmentActions from './AssignmentActions';
import { listBoards, createBoard } from '../../lib/boardApi';

// yyyy-mm-dd (จาก DB) -> dd/mm/yyyy (แสดงผล)
function formatDateForDisplay(iso) {
  if (!iso) return 'ไม่ระบุกำหนดส่ง';
  const [year, month, day] = String(iso).slice(0, 10).split('-');
  return `${day}/${month}/${year}`;
}

// แปลงแถวในตาราง boards ให้เป็นรูปแบบที่หน้านี้และ TrelloBoardView ใช้
// หมายเหตุ: id ต้องเป็น external_key เพราะ TrelloBoardView ใช้ id นี้เปิดบอร์ดเดิมใน DB
function boardToAssignment(row) {
  return {
    id: row.external_key,
    dbId: row.id,
    title: row.name,
    subject: row.subject || '',
    dueDate: formatDateForDisplay(row.due_date),
    status: row.status || 'pending',
    workType: row.work_type || 'group',
    hasBoard: true,
    files: Array.isArray(row.files) ? row.files : [],
  };
}

export default function AssignmentsView() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedBoardAssignment, setSelectedBoardAssignment] = useState(null);
  const [selectedRegularAssignment, setSelectedRegularAssignment] = useState(null);

  const [pendingAssignments, setPendingAssignments] = useState([]);
  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // โหลดรายการงาน (บอร์ด) จากฐานข้อมูล
  const loadAssignments = useCallback(async () => {
    try {
      setLoadError('');
      const rows = await listBoards();
      const items = rows.map(boardToAssignment);
      setPendingAssignments(items.filter((i) => i.status !== 'submitted'));
      setSubmittedAssignments(items.filter((i) => i.status === 'submitted'));
    } catch (e) {
      console.error(e);
      setLoadError('โหลดรายการงานไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const currentList = activeTab === 'pending' ? pendingAssignments : submittedAssignments;

  // งานที่ยังไม่ได้สร้างบอร์ด มีการเลือกเชื่อมสร้างบอร์ด
  const unboardedAssignments = pendingAssignments.filter((item) => !item.hasBoard);

  const handleCardClick = (item) => {
    if (item.hasBoard) {
      setSelectedBoardAssignment(item);
    } else {
      setSelectedRegularAssignment(item);
    }
  };

  // บันทึกลงฐานข้อมูลก่อน สำเร็จแล้วค่อยแสดงในรายการ (ถ้าพลาดจะ throw ให้ฟอร์มแสดงข้อผิดพลาด)
  const handleCreateBoard = async ({
    linkedAssignmentId,
    title,
    subject,
    dueDateIso,
    workType,
    files,
  }) => {
    const row = await createBoard({
      name: title,
      externalKey: linkedAssignmentId ? String(linkedAssignmentId) : crypto.randomUUID(),
      subject,
      dueDate: dueDateIso,
      workType,
      files,
    });
    setPendingAssignments((prev) => [boardToAssignment(row), ...prev]);
    setActiveTab('pending');
  };

  if (selectedBoardAssignment) {
    return (
      <div className="h-full">
        <TrelloBoardView
          assignment={selectedBoardAssignment}
          onBack={() => setSelectedBoardAssignment(null)}
        />
      </div>
    );
  }

  return (
    <div className="w-full min-h-full bg-[#F8FBFF] pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-5">
        {/* แบนเนอร์ส่วนหัว */}
        <div className="bg-white border border-slate-200/80 rounded-3xl px-6 py-5 sm:px-8 sm:py-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div
                role="heading"
                aria-level={1}
                className="text-2xl sm:text-3xl font-extrabold text-[#0F2A56] tracking-tight leading-tight"
              >
                งานของฉัน
              </div>
              <p className="text-sm sm:text-base text-slate-600 mt-1 leading-snug m-0">
                จัดการงานที่ได้รับมอบหมายและติดตามความคืบหน้าได้ผ่านบอร์ด
              </p>
            </div>

            <AssignmentActions
              availableAssignments={unboardedAssignments}
              onJoinGroup={(code) => {
                console.log('เข้าร่วมกลุ่มด้วยรหัส:', code);
              }}
              onCreateBoard={handleCreateBoard}
            />
          </div>
        </div>

        {/* กรอบล้อมรอบส่วนแท็บและรายการงานทั้งหมด */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
          {/* แถบแท็บเลือกสถานะ */}
          <div className="border-b border-slate-200 flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`pb-3 pt-1 border-b-2 text-sm sm:text-base font-semibold flex items-center gap-2 transition cursor-pointer -mb-px ${
                activeTab === 'pending'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>งานที่ยังไม่ได้ส่ง</span>
              <span
                className={`min-w-6 h-6 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${
                  activeTab === 'pending'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {pendingAssignments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('submitted')}
              className={`pb-3 pt-1 border-b-2 text-sm sm:text-base font-semibold flex items-center gap-2 transition cursor-pointer -mb-px ${
                activeTab === 'submitted'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>งานที่ส่งแล้ว</span>
              <span
                className={`min-w-6 h-6 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${
                  activeTab === 'submitted'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {submittedAssignments.length}
              </span>
            </button>
          </div>

          {/* รายการการ์ดงาน */}
          {loadError && (
            <div
              role="alert"
              className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center justify-between gap-3"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadAssignments();
                }}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                โหลดใหม่
              </button>
            </div>
          )}

          <div className="space-y-3">
            {loading ? (
              <div className="py-16 text-center text-sm text-slate-500">กำลังโหลดรายการงาน...</div>
            ) : currentList.length > 0 ? (
              currentList.map((item) => {
                const isPending = activeTab === 'pending';
                const isGroup = item.workType === 'group';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleCardClick(item)}
                    className="group bg-white border border-slate-200/80 hover:border-blue-300 rounded-2xl p-4 sm:px-5 sm:py-4 flex items-center justify-between gap-4 hover:shadow-sm transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                          item.hasBoard
                            ? 'bg-blue-50 text-blue-600'
                            : isPending
                            ? 'bg-rose-50 text-rose-500 group-hover:bg-blue-50 group-hover:text-blue-600'
                            : 'bg-emerald-50 text-emerald-600 group-hover:bg-blue-50 group-hover:text-blue-600'
                        }`}
                      >
                        {item.hasBoard ? (
                          <FolderKanban className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate m-0">
                            {item.title}
                          </h3>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isGroup
                                ? 'bg-indigo-50 text-indigo-600'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isGroup ? <Users className="w-3 h-3" /> : <User className="w-3 h-3" />}
                            <span>{isGroup ? 'งานกลุ่ม' : 'งานเดี่ยว'}</span>
                          </span>

                          {item.hasBoard && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
                              <FolderKanban className="w-3 h-3" />
                              <span>บอร์ด Trello</span>
                            </span>
                          )}
                        </div>

                        {item.subject && (
                          <p className="text-xs text-slate-500 mt-1 truncate m-0">{item.subject}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {item.dueDate && (
                        <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-50 px-3.5 py-1.5 rounded-full border border-slate-200/70">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{isPending ? `ครบกำหนด ${item.dueDate}` : item.dueDate}</span>
                        </div>
                      )}

                      <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-blue-50 text-slate-400 group-hover:text-blue-600 flex items-center justify-center transition">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl py-16 text-center">
                <FolderKanban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-600">ไม่มีรายการงานในหมวดหมู่นี้</p>
                <p className="text-xs text-slate-400 mt-1">
                  กดปุ่ม "สร้างบอร์ด" ด้านบนเพื่อสร้างบอร์ดวางแผนงานของคุณ
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* แจ้งสถานะงานที่ยังไม่ได้เชื่อมบอร์ด */}
      {selectedRegularAssignment &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setSelectedRegularAssignment(null)}
          >
            <div
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 pt-5 pb-4 flex items-start justify-between border-b border-slate-100">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 mb-2">
                    {selectedRegularAssignment.workType === 'group' ? 'งานกลุ่ม' : 'งานเดี่ยว'}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 m-0">
                    {selectedRegularAssignment.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 m-0">
                    {selectedRegularAssignment.subject}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRegularAssignment(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  aria-label="ปิด"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2.5 text-sm font-medium text-blue-700 bg-blue-50/70 p-3.5 rounded-xl border border-blue-100">
                  <Info className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>ส่วนนี้ยังไม่เสร็จ ต้องเชื่อมไปหน้าส่งงานในรายวิชา</span>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRegularAssignment(null)}
                  className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}