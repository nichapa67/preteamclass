import { useState } from 'react';
import { EMPTY_DEPENDENCIES, DEPENDENCY_TYPES, countDependencies, } from '../../lib/boardConstants';

// แผงเลือกการ์ดที่ต้องทำก่อน / ทำต่อ / ทำพร้อมกัน
export default function DependenciesPanel({
  value = EMPTY_DEPENDENCIES,
  allCards = [],
  currentCardId,
  onChange,
}) {
  const [activeType, setActiveType] = useState('blockedBy');

  const availableCards = allCards.filter((c) => c.id !== currentCardId);
  const currentList = value[activeType] || [];

  const toggleCard = (cardId) => {
    const exists = currentList.includes(cardId);
    // ป้องกันการเลือกการ์ดซ้ำข้ามหมวด ย้ายมาหมวดที่กดเลือกแทน
    const next = {
      blockedBy: (value.blockedBy || []).filter((id) => id !== cardId),
      blocks: (value.blocks || []).filter((id) => id !== cardId),
      related: (value.related || []).filter((id) => id !== cardId),
    };
    if (!exists) {
      next[activeType] = [...next[activeType], cardId];
    }
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {/* แท็บเลือกประเภทความสัมพันธ์ */}
      <div className="flex flex-wrap gap-1.5">
        {DEPENDENCY_TYPES.map(({ key, label, icon: Icon }) => {
          const count = value[key]?.length || 0;
          const isActive = activeType === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveType(key)}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{label}</span>
              {count > 0 && (
                <span
                  className={`min-w-4 h-4 px-1 rounded-full text-[10px] flex items-center justify-center ${
                    isActive ? 'bg-white/25 text-white' : 'bg-blue-50 text-blue-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* คำอธิบายสั้นๆ */}
      <p className="text-[11px] text-slate-500 m-0">
        {DEPENDENCY_TYPES.find((t) => t.key === activeType)?.desc}
      </p>

      {/* รายการการ์ดให้เลือก */}
      {availableCards.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl">
          ยังไม่มีการ์ดอื่นในบอร์ดให้เชื่อมโยง
        </div>
      ) : (
        <div className="max-h-40 overflow-y-auto space-y-1.5 pr-0.5 [scrollbar-width:thin]">
          {availableCards.map((c) => {
            const isSelected = currentList.includes(c.id);
            const isDone = c.columnId === 'done';
            return (
              <label
                key={c.id}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs cursor-pointer transition ${
                  isSelected
                    ? 'bg-white border-blue-400 ring-1 ring-blue-500/20'
                    : 'bg-white/80 border-slate-200/80 hover:bg-white'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleCard(c.id)}
                  className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer shrink-0"
                />
                <span
                  className={`flex-1 min-w-0 truncate font-medium ${
                    isDone ? 'text-slate-400 line-through' : 'text-slate-800'
                  }`}
                >
                  {c.title}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    isDone ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {c.columnTitle}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ส่วนแสดงสรุปลำดับงานที่เชื่อมโยงไว้ ใช้ใน CardDetail
export function DependenciesSummary({ value = EMPTY_DEPENDENCIES, allCards = [] }) {
  if (countDependencies(value) === 0) return null;

  return (
    <div className="space-y-1.5">
      <span className="text-xs font-semibold text-slate-700 block">
        ลำดับและการเชื่อมโยงงาน
      </span>
      <div className="space-y-1 text-xs text-slate-700 leading-relaxed">
        {DEPENDENCY_TYPES.map(({ key, label }) => {
          const ids = value[key] || [];
          const targets = ids
            .map((id) => allCards.find((c) => c.id === id))
            .filter(Boolean);

          if (targets.length === 0) return null;

          return (
            <p key={key} className="m-0">
              <span className="font-semibold text-slate-800">{label}:</span>{' '}
              {targets.map((target, idx) => (
                <span key={target.id}>
                  <span
                    className={
                      target.columnId === 'done'
                        ? 'line-through text-slate-400'
                        : 'text-slate-600'
                    }
                  >
                    {target.title}
                  </span>
                  {idx < targets.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          );
        })}
      </div>
    </div>
  );
}