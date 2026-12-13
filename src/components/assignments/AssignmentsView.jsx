import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  User,
  Calendar,
  //CheckCircle2,
  ChevronRight,
  FolderKanban,
  FileText,
  //ClipboardList,
  X,
} from 'lucide-react';
import TrelloBoardView from '../board/TrelloBoardView';
import AssignmentActions from './AssignmentActions';

export default function AssignmentsView() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedBoardAssignment, setSelectedBoardAssignment] = useState(null);
  const [selectedRegularAssignment, setSelectedRegularAssignment] = useState(null);

  const [pendingAssignments, setPendingAssignments] = useState([
    {
      id: 1,
      title: 'Software Testing (Project Board)',
      subject: 'รายวิชา: Software Engineering',
      dueDate: '23/07/2026',
      status: 'pending',
      workType: 'group',
      hasBoard: true,
    },
    {
      id: 2,
      title: 'แบบฝึกหัดบทที่ 4: ER Diagram',
      subject: 'รายวิชา: Database Systems',
      dueDate: '26/07/2026',
      status: 'pending',
      workType: 'individual',
      hasBoard: false,
    },
  ]);

  const [submittedAssignments, setSubmittedAssignments] = useState([
    {
      id: 5,
      title: 'Computer Network Lab 3',
      subject: 'รายวิชา: Computer Networks',
      dueDate: 'ส่งเมื่อ 20/07/2026',
      status: 'submitted',
      workType: 'group',
      hasBoard: true,
    },
  ]);

  const currentList = activeTab === 'pending' ? pendingAssignments : submittedAssignments;

  // งานที่ยังไม่ได้สร้างบอร์ด เพื่อให้เลือกเชื่อมในหน้าต่าง "สร้างบอร์ด" ได้
  const unboardedAssignments = pendingAssignments.filter((item) => !item.hasBoard);

  const handleCardClick = (item) => {
    if (item.hasBoard) {
      setSelectedBoardAssignment(item);
    } else {
      setSelectedRegularAssignment(item);
    }
  };

  const handleCreateBoard = ({ linkedAssignmentId, title, subject, dueDate, workType, files }) => {
    if (linkedAssignmentId) {
      // เชื่อมบอร์ดเข้ากับงานที่มีอยู่แล้ว
      setPendingAssignments((prev) =>
        prev.map((item) =>
          item.id === linkedAssignmentId
            ? { ...item, title, workType, hasBoard: true, files }
            : item
        )
      );
    } else {
      // สร้างบอร์ดอิสระใหม่
      setPendingAssignments((prev) => [
        {
          id: Date.now(),
          title,
          subject,
          dueDate,
          status: 'pending',
          workType,
          hasBoard: true,
          files,
        },
        ...prev,
      ]);
    }
    setActiveTab('pending');
  };

  const handleSubmitRegularWork = (item) => {
    setPendingAssignments((prev) => prev.filter((a) => a.id !== item.id));
    setSubmittedAssignments((prev) => [{ ...item, status: 'submitted' }, ...prev]);
    setSelectedRegularAssignment(null);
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
        {/* แบนเนอร์ส่วนหัว: พื้นหลังสีขาวคลีน */}
        <div className="bg-white border border-slate-200/80 rounded-3xl px-6 py-5 sm:px-8 sm:py-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* ฝั่งซ้าย: หัวข้อ + คำอธิบาย */}
            <div>
              <div
                role="heading"
                aria-level={1}
                className="text-2xl sm:text-3xl font-extrabold text-[#0F2A56] tracking-tight leading-tight"
              >
                งานของฉัน
              </div>
              <p className="text-sm sm:text-base text-slate-600 mt-1 leading-snug m-0">
                จัดการงานที่ได้รับมอบหมายและติดตามความคืบหน้าได้อย่างง่ายดาย
              </p>
            </div>

            {/* ฝั่งขวา: ปุ่มเข้าร่วมกลุ่ม + สร้างบอร์ด */}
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
          {/* แถบแท็บเลือกสถานะแบบเส้นขีดใต้ */}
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
          <div className="space-y-3">
            {currentList.length > 0 ? (
              currentList.map((item) => {
                const isPending = activeTab === 'pending';
                const isGroup = item.workType === 'group';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleCardClick(item)}
                    className="group bg-white border border-slate-200/80 hover:border-blue-300 rounded-2xl p-4 sm:px-5 sm:py-4 flex items-center justify-between gap-4 hover:shadow-sm transition-all cursor-pointer"
                  >
                    {/* ฝั่งซ้าย: ไอคอน + ชื่องาน + ป้ายประเภทงาน */}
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

                    {/* ฝั่งขวา: วันครบกำหนด + ปุ่มลูกศร */}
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

      {/* Modal แสดงรายละเอียดสำหรับงานส่งทั่วไป (ที่ไม่ได้สร้างบอร์ด Trello) */}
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
                    {selectedRegularAssignment.workType === 'group' ? 'งานกลุ่ม' : 'งานเดี่ยว'} • ส่งงานทั่วไป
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
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span>กำหนดส่ง: {selectedRegularAssignment.dueDate}</span>
                </div>
                <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 m-0">
                  งานนี้เป็นงานส่งทั่วไป (ยังไม่ได้เชื่อมบอร์ด Trello) สามารถกดยืนยันการส่งงานด้านล่างได้ทันที
                </p>
              </div>

              <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedRegularAssignment(null)}
                  className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
                >
                  ปิด
                </button>
                {selectedRegularAssignment.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleSubmitRegularWork(selectedRegularAssignment)}
                    className="h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-xs shadow-blue-600/20 transition cursor-pointer"
                  >
                    ทำเครื่องหมายว่าส่งแล้ว
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}