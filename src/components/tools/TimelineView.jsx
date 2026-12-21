import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Clock,
  GitBranch,
  Calendar,
} from 'lucide-react';
import { MEMBERS, formatDueDate } from '../../lib/boardConstants';
import { toKey } from '../../lib/Date';

const DAY_LABELS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const SHORT_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

// โทนสีตามคอลัมน์ / สถานะ
const COLUMN_THEME = {
  todo: {
    dot: 'bg-amber-500',
    bar: 'bg-amber-100/90 border-amber-300 text-amber-950',
    fill: 'bg-amber-400/50',
    badge: 'bg-amber-50 text-amber-700',
  },
  doing: {
    dot: 'bg-blue-500',
    bar: 'bg-blue-100/90 border-blue-300 text-blue-950',
    fill: 'bg-blue-400/50',
    badge: 'bg-blue-50 text-blue-700',
  },
  done: {
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-100/90 border-emerald-300 text-emerald-950',
    fill: 'bg-emerald-400/50',
    badge: 'bg-emerald-50 text-emerald-700',
  },
};

const FALLBACK_THEME = {
  dot: 'bg-indigo-500',
  bar: 'bg-indigo-100/90 border-indigo-300 text-indigo-950',
  fill: 'bg-indigo-400/50',
  badge: 'bg-indigo-50 text-indigo-700',
};

const ROW_HEIGHT = 48;
const GROUP_HEADER_HEIGHT = 38;
const SIDEBAR_WIDTH = 260;

function parseDate(str) {
  if (!str) return null;
  const d = new Date(`${str}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function diffDays(a, b) {
  const ms = 1000 * 60 * 60 * 24;
  return Math.round((a.getTime() - b.getTime()) / ms);
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatShortDate(date) {
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]}`;
}

function getCardProgress(card, columnId) {
  if (card.subtasks?.length > 0) {
    const done = card.subtasks.filter((s) => s.done).length;
    return Math.round((done / card.subtasks.length) * 100);
  }
  if (columnId === 'done') return 100;
  if (columnId === 'doing') return 50;
  return 0;
}

// คำนวณวันเริ่ม-สิ้นสุดสำหรับการ์ดที่ยังไม่ได้ระบุวัน
function getCardDates(card, fallbackBase) {
  const due = parseDate(card.dueDate);
  const start = parseDate(card.startDate);

  if (start && due) {
    return start <= due ? { start, end: due } : { start: due, end: start };
  }
  if (due) {
    return { start: addDays(due, -3), end: due };
  }
  if (start) {
    return { start, end: addDays(start, 3) };
  }
  return { start: fallbackBase, end: addDays(fallbackBase, 2) };
}

export default function TimelineView({ columns = [], onCardClick }) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const todayKey = toKey(today);

  const [rangeWeeks, setRangeWeeks] = useState(2); // 2 | 4
  const [showDeps, setShowDeps] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState({});

  // แสดงคอลัมน์รายการงานด้านซ้ายอัตโนมัติเฉพาะหน้าจอแนวนอน/คอมพิวเตอร์ (>= 768px)
  const [showLeftCol, setShowLeftCol] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const handleResize = () => setShowLeftCol(window.innerWidth >= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const leftColWidth = showLeftCol ? SIDEBAR_WIDTH : 0;

  const [windowStart, setWindowStart] = useState(() => {
    const datedCards = columns
      .flatMap((c) => c.cards)
      .map((card) => parseDate(card.startDate) || parseDate(card.dueDate))
      .filter(Boolean);
    if (datedCards.length > 0) {
      datedCards.sort((a, b) => a - b);
      return getMonday(addDays(datedCards[0], -2));
    }
    return getMonday(addDays(today, -3));
  });

  // ล็อกวันตั้งต้นสำหรับการ์ดที่ยังไม่ได้ระบุ startDate / dueDate เพื่อไม่ให้ขยับตามปฏิทิน
  const [anchorDate] = useState(() => windowStart);

  const totalDays = rangeWeeks * 7;
  const dayWidth = rangeWeeks === 2 ? 64 : 44;
  const gridWidth = totalDays * dayWidth;

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, i) => addDays(windowStart, i)),
    [windowStart, totalDays]
  );

  // แบ่งกลุ่มหัวตารางเป็นรายสัปดาห์
  const weeks = useMemo(() => {
    const list = [];
    for (let i = 0; i < rangeWeeks; i++) {
      const start = addDays(windowStart, i * 7);
      const end = addDays(start, 6);
      list.push({
        label: `${formatShortDate(start)} – ${formatShortDate(end)}`,
        days: days.slice(i * 7, i * 7 + 7),
      });
    }
    return list;
  }, [windowStart, rangeWeeks, days]);

  const toggleGroup = (colId) => {
    setCollapsedGroups((prev) => ({ ...prev, [colId]: !prev[colId] }));
  };

  // สร้างรายการแถวทั้งหมด (หัวกลุ่ม + การ์ด) และตำแหน่งพิกัดสำหรับวาดเส้นเชื่อมโยง
  const { rows, cardLayoutMap, totalHeight, totalTaskCount } = useMemo(() => {
    const list = [];
    const layoutMap = new Map();
    let y = 0;
    let count = 0;

    columns.forEach((col) => {
      const theme = COLUMN_THEME[col.id] || FALLBACK_THEME;
      const isCollapsed = Boolean(collapsedGroups[col.id]);
      count += col.cards.length;

      list.push({
        kind: 'group',
        id: col.id,
        title: col.title,
        count: col.cards.length,
        theme,
        isCollapsed,
        y,
      });
      y += GROUP_HEADER_HEIGHT;

      if (!isCollapsed) {
        col.cards.forEach((card, idx) => {
          const { start, end } = getCardDates(card, addDays(anchorDate, idx));
          const startOffset = diffDays(start, windowStart);
          const duration = Math.max(1, diffDays(end, start) + 1);

          const rawLeft = startOffset * dayWidth;
          const rawWidth = duration * dayWidth;

          // กรณีงานเลยขอบซ้ายหรือขวาของช่วงเวลาที่แสดง
          const isVisible = rawLeft + rawWidth > 0 && rawLeft < gridWidth;
          const clampedLeft = Math.max(2, rawLeft);
          const clampedRight = Math.min(gridWidth - 2, rawLeft + rawWidth);
          const clampedWidth = Math.max(28, clampedRight - clampedLeft);

          const barInfo = {
            cardId: card.id,
            columnId: col.id,
            title: card.title,
            start,
            end,
            left: clampedLeft,
            width: clampedWidth,
            y,
            centerY: y + ROW_HEIGHT / 2,
            isVisible,
            progress: getCardProgress(card, col.id),
          };

          layoutMap.set(card.id, barInfo);

          list.push({
            kind: 'task',
            id: card.id,
            columnId: col.id,
            card,
            theme,
            bar: barInfo,
            y,
          });
          y += ROW_HEIGHT;
        });
      }
    });

    return { rows: list, cardLayoutMap: layoutMap, totalHeight: y, totalTaskCount: count };
  }, [columns, collapsedGroups, windowStart, anchorDate, dayWidth, gridWidth]);

  // คำนวณเส้นเชื่อมโยง (Dependencies) แบบ Bezier Curve
  const dependencyPaths = useMemo(() => {
    if (!showDeps) return [];
    const edges = [];
    const seen = new Set();

    columns.forEach((col) => {
      col.cards.forEach((card) => {
        const deps = card.dependencies;
        if (!deps) return;

        // blockedBy: การ์ดก่อนหน้า -> การ์ดนี้
        (deps.blockedBy || []).forEach((fromId) => {
          const key = `${fromId}->${card.id}`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ fromId, toId: card.id });
          }
        });

        // blocks: การ์ดนี้ -> การ์ดถัดไป
        (deps.blocks || []).forEach((toId) => {
          const key = `${card.id}->${toId}`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ fromId: card.id, toId });
          }
        });
      });
    });

    return edges
      .map(({ fromId, toId }) => {
        const from = cardLayoutMap.get(fromId);
        const to = cardLayoutMap.get(toId);
        if (!from || !to || (!from.isVisible && !to.isVisible)) return null;

        const x1 = from.left + from.width;
        const y1 = from.centerY;
        const x2 = to.left;
        const y2 = to.centerY;

        const cp = Math.max(24, Math.abs(x2 - x1) * 0.45);
        const d =
          x2 >= x1 + 8
            ? `M ${x1} ${y1} C ${x1 + cp} ${y1}, ${x2 - cp} ${y2}, ${x2} ${y2}`
            : `M ${x1} ${y1} C ${x1 + 22} ${y1}, ${x1 + 22} ${y1 + (y2 > y1 ? 22 : -22)}, ${(x1 + x2) / 2} ${(y1 + y2) / 2} S ${x2 - 22} ${y2}, ${x2} ${y2}`;

        return { id: `${fromId}-${toId}`, d, x2, y2 };
      })
      .filter(Boolean);
  }, [columns, cardLayoutMap, showDeps]);

  const todayOffset = diffDays(today, windowStart);
  const showTodayLine = todayOffset >= 0 && todayOffset < totalDays;
  const todayX = todayOffset * dayWidth + dayWidth / 2;

  const goToday = () => setWindowStart(getMonday(addDays(today, -3)));
  const shiftWindow = (deltaDays) => setWindowStart((prev) => addDays(prev, deltaDays));

  return (
    <div className="flex-1 min-h-0 p-3 sm:p-4 flex flex-col overflow-hidden bg-[#F8FBFF]">
      <div className="flex-1 min-h-0 bg-white border border-slate-200/80 rounded-2xl shadow-2xs flex flex-col overflow-hidden">
        {/* TOOLBAR */}
        <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 m-0">แผนงาน</h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold shrink-0">
              {totalTaskCount} งาน
            </span>

            <div className="flex items-center gap-1 ml-1 sm:ml-2">
              <button
                type="button"
                onClick={() => shiftWindow(-7)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer transition"
                aria-label="สัปดาห์ก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goToday}
                className="h-8 px-2.5 sm:px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition"
              >
                วันนี้
              </button>
              <button
                type="button"
                onClick={() => shiftWindow(7)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer transition"
                aria-label="สัปดาห์ถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Toggle แสดงเส้นเชื่อมโยงงาน */}
            <button
              type="button"
              onClick={() => setShowDeps((v) => !v)}
              className={`h-8 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition ${
                showDeps
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>เส้นเชื่อมโยง</span>
            </button>

            {/* สลับมุมมอง 2 สัปดาห์ / 4 สัปดาห์ */}
            <div className="p-0.5 bg-slate-100 rounded-xl inline-flex items-center">
              {[2, 4].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setRangeWeeks(w)}
                  className={`h-7 px-3 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    rangeWeeks === w
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {w} สัปดาห์
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TIMELINE BODY (Scrollable horizontally & vertically) */}
        <div className="flex-1 min-h-0 overflow-auto relative [scrollbar-width:thin]">
          <div style={{ width: leftColWidth + gridWidth }} className="min-w-full relative">
            {/* STICKY HEADER */}
            <div className="sticky top-0 z-30 flex bg-white border-b border-slate-200/80">
              {/* มุมซ้ายบน (แสดงเฉพาะจอแนวนอน/คอมพิวเตอร์) */}
              {showLeftCol && (
                <div
                  style={{ width: SIDEBAR_WIDTH }}
                  className="sticky left-0 z-40 shrink-0 bg-white border-r border-slate-200/80 px-4 flex items-center justify-between"
                >
                  <span className="text-xs font-bold text-slate-500">รายการงาน</span>
                </div>
              )}

              {/* หัวสัปดาห์ + วัน */}
              <div className="flex flex-col" style={{ width: gridWidth }}>
                <div className="flex border-b border-slate-100">
                  {weeks.map((week, idx) => (
                    <div
                      key={idx}
                      style={{ width: 7 * dayWidth }}
                      className="px-2 py-1.5 text-[11px] font-bold text-slate-500 border-r border-slate-100 last:border-r-0 truncate"
                    >
                      {week.label}
                    </div>
                  ))}
                </div>
                <div className="flex">
                  {days.map((d) => {
                    const key = toKey(d);
                    const isToday = key === todayKey;
                    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                    return (
                      <div
                        key={key}
                        style={{ width: dayWidth }}
                        className={`py-1.5 flex flex-col items-center justify-center text-[10px] border-r border-slate-100 last:border-r-0 ${
                          isWeekend ? 'bg-slate-50/70' : ''
                        }`}
                      >
                        <span
                          className={
                            isToday ? 'text-blue-600 font-bold' : 'text-slate-400 font-medium'
                          }
                        >
                          {DAY_LABELS[d.getDay()]}
                        </span>
                        <span
                          className={`mt-0.5 w-6 h-5 rounded-full flex items-center justify-center font-bold ${
                            isToday ? 'bg-slate-900 text-white' : 'text-slate-700'
                          }`}
                        >
                          {d.getDate()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ROWS + GRID */}
            <div className="relative" style={{ height: Math.max(totalHeight, 240) }}>
              {/* พื้นหลังเส้นตารางแนวตั้งฝั่งขวา */}
              <div
                style={{ left: leftColWidth, width: gridWidth, height: Math.max(totalHeight, 240) }}
                className="absolute top-0 flex pointer-events-none"
              >
                {days.map((d) => {
                  const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <div
                      key={toKey(d)}
                      style={{ width: dayWidth }}
                      className={`h-full border-r border-slate-100/90 last:border-r-0 ${
                        isWeekend ? 'bg-slate-50/55' : ''
                      }`}
                    />
                  );
                })}
              </div>

              {/* เส้นบอกวันปัจจุบัน (Today Marker) */}
              {showTodayLine && (
                <div
                  style={{ left: leftColWidth + todayX, height: Math.max(totalHeight, 240) }}
                  className="absolute top-0 w-px bg-slate-900/75 z-20 pointer-events-none"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 -translate-x-1/2 -translate-y-1/2" />
                  <span className="absolute top-0 left-2 px-1.5 py-0.5 rounded-md bg-slate-900 text-white text-[9px] font-bold whitespace-nowrap shadow-xs">
                    วันนี้
                  </span>
                </div>
              )}

              {/* SVG Overlay สำหรับวาดเส้นเชื่อมโยงงาน */}
              {showDeps && dependencyPaths.length > 0 && (
                <svg
                  style={{ left: leftColWidth, width: gridWidth, height: Math.max(totalHeight, 240) }}
                  className="absolute top-0 pointer-events-none z-10 overflow-visible"
                >
                  <defs>
                    <marker
                      id="dep-arrow"
                      viewBox="0 0 8 8"
                      refX="7"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 7 4 L 0 7 z" fill="#64748B" />
                    </marker>
                  </defs>
                  {dependencyPaths.map((edge) => (
                    <path
                      key={edge.id}
                      d={edge.d}
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="1.5"
                      strokeOpacity="0.65"
                      markerEnd="url(#dep-arrow)"
                    />
                  ))}
                </svg>
              )}

              {/* แสดงแถวกลุ่มและแถวการ์ด */}
              {rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <Calendar className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm m-0">ยังไม่มีรายการงานในบอร์ด</p>
                </div>
              ) : (
                rows.map((row) => {
                  if (row.kind === 'group') {
                    return (
                      <div
                        key={`grp-${row.id}`}
                        style={{ top: row.y, height: GROUP_HEADER_HEIGHT }}
                        className="absolute left-0 right-0 flex border-b border-slate-100 bg-slate-50/70"
                      >
                        {showLeftCol ? (
                          <button
                            type="button"
                            onClick={() => toggleGroup(row.id)}
                            style={{ width: SIDEBAR_WIDTH }}
                            className="sticky left-0 z-20 shrink-0 bg-slate-50/95 border-r border-slate-200/80 px-4 flex items-center justify-between text-left cursor-pointer hover:bg-slate-100/80 transition"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${row.theme.dot}`} />
                              <span className="text-xs font-bold text-slate-700 truncate">
                                {row.title}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-400">
                                {row.count}
                              </span>
                            </div>
                            {row.isCollapsed ? (
                              <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                          </button>
                        ) : (
                          <div className="sticky left-2 z-20 flex items-center">
                            <button
                              type="button"
                              onClick={() => toggleGroup(row.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-slate-200/80 shadow-2xs text-[11px] font-bold text-slate-700 cursor-pointer hover:bg-slate-50 transition"
                            >
                              <span className={`w-2 h-2 rounded-full shrink-0 ${row.theme.dot}`} />
                              <span>{row.title}</span>
                              <span className="text-slate-400 font-semibold">{row.count}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }

                  const { card, theme, bar, columnId } = row;
                  const assignees = (card.assignees || [])
                    .map((id) => MEMBERS.find((m) => m.id === id))
                    .filter(Boolean);

                  return (
                    <div
                      key={`task-${row.id}`}
                      style={{ top: row.y, height: ROW_HEIGHT }}
                      className="absolute left-0 right-0 flex border-b border-slate-100/90 hover:bg-blue-50/20 transition"
                    >
                      {/* คอลัมน์ซ้าย (แสดงเฉพาะจอแนวนอน/คอมพิวเตอร์) */}
                      {showLeftCol && (
                        <button
                          type="button"
                          onClick={() => onCardClick?.(columnId, card.id)}
                          style={{ width: SIDEBAR_WIDTH }}
                          className="sticky left-0 z-20 shrink-0 bg-white/95 border-r border-slate-200/80 px-4 flex items-center gap-2.5 text-left cursor-pointer hover:bg-slate-50/90 transition"
                        >
                          {columnId === 'done' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : columnId === 'doing' ? (
                            <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}

                          <span
                            className={`flex-1 min-w-0 truncate text-xs font-medium ${
                              columnId === 'done' ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}
                          >
                            {card.title}
                          </span>

                          {assignees.length > 0 && (
                            <div className="flex items-center -space-x-1.5 shrink-0">
                              {assignees.slice(0, 2).map((m) => (
                                <span
                                  key={m.id}
                                  title={m.name}
                                  className={`w-5 h-5 rounded-full border border-white flex items-center justify-center text-[9px] font-bold text-slate-900 ${m.bg}`}
                                >
                                  {m.initial}
                                </span>
                              ))}
                            </div>
                          )}
                        </button>
                      )}

                      {/* แถบงานฝั่งขวา */}
                      <div className="relative flex-1" style={{ width: gridWidth }}>
                        {bar.isVisible && (
                          <button
                            type="button"
                            onClick={() => onCardClick?.(columnId, card.id)}
                            style={{ left: bar.left, width: bar.width }}
                            title={`${card.title} (${formatDueDate(toKey(bar.start))} – ${formatDueDate(toKey(bar.end))})`}
                            className={`absolute top-1/2 -translate-y-1/2 h-8 rounded-full border px-2 flex items-center gap-1.5 overflow-hidden shadow-2xs hover:shadow-sm hover:brightness-97 cursor-pointer transition z-10 ${theme.bar}`}
                          >
                            {/* แถบความคืบหน้าด้านใน */}
                            <div
                              style={{ width: `${bar.progress}%` }}
                              className={`absolute inset-y-0 left-0 pointer-events-none transition-all duration-300 ${theme.fill}`}
                            />

                            {assignees[0] && (
                              <span
                                className={`relative z-10 w-5 h-5 rounded-full border border-white/80 flex items-center justify-center text-[9px] font-bold text-slate-900 shrink-0 ${assignees[0].bg}`}
                              >
                                {assignees[0].initial}
                              </span>
                            )}

                            <span className="relative z-10 text-[11px] font-semibold truncate flex-1 text-left">
                              {bar.width >= 150
                                ? showLeftCol
                                  ? `${formatShortDate(bar.start)} – ${formatShortDate(bar.end)}`
                                  : card.title
                                : card.title}
                            </span>

                            {bar.width >= 90 && (
                              <span className="relative z-10 text-[10px] font-bold opacity-80 shrink-0">
                                {bar.progress}%
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}