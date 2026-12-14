import { useRef, useState, useEffect } from 'react';
import {
  MousePointer2,
  Shapes,
  Type,
  PenTool,
  MessageCircleMore,
  Trash2,
  Undo2,
  RotateCcw,
  Square,
  Circle,
  Triangle,
} from 'lucide-react';

const TOOLS = [
  { id: 'select', icon: MousePointer2, title: 'เลือก / ย้าย', hint: 'คลิกเพื่อเลือก ลากเพื่อย้าย ดึงมุมเพื่อย่อ-ขยาย หรือดับเบิลคลิกเพื่อแก้ไขข้อความ' },
  { id: 'shape', icon: Shapes, title: 'เพิ่มรูปทรง', hint: 'เลือกรูปทรงและสี จากนั้นคลิกบนพื้นที่ว่างเพื่อวาง' },
  { id: 'text', icon: Type, title: 'เพิ่มข้อความ', hint: 'คลิกบนพื้นที่ว่างเพื่อพิมพ์ข้อความ' },
  { id: 'draw', icon: PenTool, title: 'วาดเส้นอิสระ', hint: 'กดค้างแล้วลากเพื่อวาดเส้นหรือโยงความสัมพันธ์' },
  { id: 'comment', icon: MessageCircleMore, title: 'เพิ่มความคิดเห็น', hint: 'คลิกบนพื้นที่ว่างเพื่อแปะโน้ตความคิดเห็น' },
];

const SHAPE_TYPES = [
  { id: 'rect', icon: Square, title: 'สี่เหลี่ยม' },
  { id: 'circle', icon: Circle, title: 'วงกลม' },
  { id: 'triangle', icon: Triangle, title: 'สามเหลี่ยม' },
];

const COLORS = [
  { id: 'blue', stroke: '#2563EB', fill: '#EFF6FF', text: 'text-blue-950', dot: 'bg-blue-600', shape: 'bg-blue-50 border-blue-500 text-blue-950' },
  { id: 'indigo', stroke: '#4F46E5', fill: '#EEF2FF', text: 'text-indigo-950', dot: 'bg-indigo-600', shape: 'bg-indigo-50 border-indigo-500 text-indigo-950' },
  { id: 'emerald', stroke: '#059669', fill: '#ECFDF5', text: 'text-emerald-950', dot: 'bg-emerald-600', shape: 'bg-emerald-50 border-emerald-500 text-emerald-950' },
  { id: 'amber', stroke: '#D97706', fill: '#FFFBEB', text: 'text-amber-950', dot: 'bg-amber-500', shape: 'bg-amber-50 border-amber-500 text-amber-950' },
  { id: 'rose', stroke: '#E11D48', fill: '#FFF1F2', text: 'text-rose-950', dot: 'bg-rose-600', shape: 'bg-rose-50 border-rose-500 text-rose-950' },
];

const PLACEHOLDER = {
  shape: 'พิมพ์ความคิด...',
  text: 'พิมพ์ข้อความ...',
  comment: 'พิมพ์ความคิดเห็น...',
};

const DEFAULT_SHAPE_SIZE = {
  rect: { width: 136, height: 52 },
  circle: { width: 112, height: 112 },
  triangle: { width: 144, height: 126 },
};

const SHAPE_HANDLES = [
  { id: 'nw', className: '-top-1.5 -left-1.5 cursor-nwse-resize' },
  { id: 'n', className: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'ne', className: '-top-1.5 -right-1.5 cursor-nesw-resize' },
  { id: 'e', className: 'top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize' },
  { id: 'se', className: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
  { id: 's', className: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
  { id: 'sw', className: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
  { id: 'w', className: 'top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize' },
];

const TEXT_HANDLES = [
  { id: 'nw', className: '-top-1.5 -left-1.5 cursor-nwse-resize' },
  { id: 'ne', className: '-top-1.5 -right-1.5 cursor-nesw-resize' },
  { id: 'se', className: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
  { id: 'sw', className: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
];

const INITIAL_NODES = [
  { id: 'n1', type: 'shape', shapeType: 'rect', x: 260, y: 140, width: 136, height: 52, text: 'ทดสอบ', color: 'blue' },
  { id: 'n2', type: 'shape', shapeType: 'circle', x: 520, y: 70, width: 112, height: 112, text: 'Test', color: 'emerald' },
  { id: 'n3', type: 'shape', shapeType: 'triangle', x: 510, y: 210, width: 144, height: 126, text: 'ลอง', color: 'indigo' },
  { id: 'n4', type: 'comment', x: 260, y: 250, text: 'อย่าลืมแก้อันเก่าด้วยนะ', color: 'amber' },
];

export default function MindMapView() {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);
  const drawingRef = useRef(null);
  const nextIdRef = useRef(100);

  const [activeTool, setActiveTool] = useState('select');
  const [activeShape, setActiveShape] = useState('rect'); // 'rect' | 'circle' | 'triangle'
  const [activeColor, setActiveColor] = useState('blue');
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [strokes, setStrokes] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const pushHistory = () => {
    setHistory((prev) => [...prev.slice(-19), { nodes, strokes }]);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setNodes(last.nodes);
    setStrokes(last.strokes);
    setHistory((prev) => prev.slice(0, -1));
    setSelectedId(null);
    setEditingId(null);
  };

  const handleClear = () => {
    if (nodes.length === 0 && strokes.length === 0) return;
    pushHistory();
    setNodes([]);
    setStrokes([]);
    setSelectedId(null);
    setEditingId(null);
  };

  const deleteById = (id) => {
    pushHistory();
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setStrokes((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (editingId === id) setEditingId(null);
  };

  // ลบรายการที่เลือกด้วยปุ่ม Delete / Backspace
  useEffect(() => {
    const onKeyDown = (e) => {
      if (editingId) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        setHistory((prev) => [...prev.slice(-19), { nodes, strokes }]);
        setNodes((prev) => prev.filter((n) => n.id !== selectedId));
        setStrokes((prev) => prev.filter((s) => s.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingId, selectedId, nodes, strokes]);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  // Canvas events
  const handleCanvasPointerDown = (e) => {
    if (e.target.closest('[data-toolbar]') || e.target.closest('[data-node]')) return;
    const { x, y } = getPoint(e);

    if (activeTool === 'draw') {
      pushHistory();
      nextIdRef.current += 1;
      const id = `s${nextIdRef.current}`;
      const colorObj = COLORS.find((c) => c.id === activeColor) || COLORS[0];
      drawingRef.current = id;
      setStrokes((prev) => [...prev, { id, color: colorObj.stroke, points: [[x, y]] }]);
      canvasRef.current.setPointerCapture(e.pointerId);
      return;
    }

    if (activeTool === 'shape' || activeTool === 'text' || activeTool === 'comment') {
      e.preventDefault();
      pushHistory();
      nextIdRef.current += 1;
      const id = `n${nextIdRef.current}`;
      const defaultText =
        activeTool === 'shape'
          ? 'ความคิดใหม่'
          : activeTool === 'comment'
          ? 'ความคิดเห็นใหม่'
          : 'ข้อความใหม่';

      const shapeDims =
        activeTool === 'shape' ? DEFAULT_SHAPE_SIZE[activeShape] || DEFAULT_SHAPE_SIZE.rect : {};

      setNodes((prev) => [
        ...prev,
        {
          id,
          type: activeTool,
          shapeType: activeTool === 'shape' ? activeShape : undefined,
          x,
          y,
          ...shapeDims,
          ...(activeTool === 'text' ? { fontSize: 16 } : {}),
          text: defaultText,
          color: activeColor,
        },
      ]);
      setSelectedId(id);
      setEditingId(id);
      return;
    }

    setSelectedId(null);
  };

  const handleCanvasPointerMove = (e) => {
    const { x, y } = getPoint(e);

    if (drawingRef.current) {
      const id = drawingRef.current;
      setStrokes((prev) =>
        prev.map((s) => (s.id === id ? { ...s, points: [...s.points, [x, y]] } : s))
      );
      return;
    }

    // ย่อ-ขยายขนาด shape และ text
    if (resizeRef.current) {
      const { id, type, shapeType, handle, startX, startY, origX, origY, origW, origH, origFontSize } =
        resizeRef.current;
      const dx = x - startX;
      const dy = y - startY;

      if (type === 'shape') {
        const minW = 56;
        const minH = shapeType === 'rect' ? 40 : 56;

        let newX = origX;
        let newY = origY;
        let newW = origW;
        let newH = origH;

        if (handle.includes('e')) {
          newW = Math.max(minW, origW + dx);
        }
        if (handle.includes('s')) {
          newH = Math.max(minH, origH + dy);
        }
        if (handle.includes('w')) {
          const clampedW = Math.max(minW, origW - dx);
          newX = origX + (origW - clampedW);
          newW = clampedW;
        }
        if (handle.includes('n')) {
          const clampedH = Math.max(minH, origH - dy);
          newY = origY + (origH - clampedH);
          newH = clampedH;
        }

        // ถ้าลากมุมของวงกลม ให้คงสัดส่วนวงกลม (ถ้าลากขอบด้านข้าง/บน/ล่าง ยืดเป็นวงรีได้)
        const isCorner = handle.length === 2;
        if (shapeType === 'circle' && isCorner) {
          const size = Math.max(newW, newH);
          if (handle.includes('w')) newX = origX + (origW - size);
          if (handle.includes('n')) newY = origY + (origH - size);
          newW = size;
          newH = size;
        }

        setNodes((prev) =>
          prev.map((n) =>
            n.id === id
              ? {
                  ...n,
                  x: Math.round(newX),
                  y: Math.round(newY),
                  width: Math.round(newW),
                  height: Math.round(newH),
                }
              : n
          )
        );
        return;
      }

      if (type === 'text') {
        const sdx = handle.includes('w') ? -dx : dx;
        const sdy = handle.includes('n') ? -dy : dy;
        const scaleW = (origW + sdx) / Math.max(origW, 1);
        const scaleH = (origH + sdy) / Math.max(origH, 1);
        const rawScale = Math.abs(sdx) > Math.abs(sdy) ? scaleW : scaleH;

        const newFontSize = Math.round(Math.min(120, Math.max(12, origFontSize * rawScale)));
        const actualScale = newFontSize / origFontSize;

        const newX = handle.includes('w') ? origX + origW * (1 - actualScale) : origX;
        const newY = handle.includes('n') ? origY + origH * (1 - actualScale) : origY;

        setNodes((prev) =>
          prev.map((n) =>
            n.id === id
              ? {
                  ...n,
                  x: Math.round(newX),
                  y: Math.round(newY),
                  fontSize: newFontSize,
                }
              : n
          )
        );
        return;
      }
    }

    if (dragRef.current) {
      const { id, offsetX, offsetY, moved } = dragRef.current;
      if (!moved) {
        pushHistory();
        dragRef.current.moved = true;
      }
      setNodes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, x: x - offsetX, y: y - offsetY } : n))
      );
    }
  };

  const handleCanvasPointerUp = () => {
    drawingRef.current = null;
    dragRef.current = null;
    resizeRef.current = null;
  };

  // Node events
  const handleNodePointerDown = (e, node) => {
    if (e.target.closest('[data-resize-handle]')) return;
    if (activeTool !== 'select' || editingId === node.id) return;
    e.stopPropagation();
    setSelectedId(node.id);
    const { x, y } = getPoint(e);
    dragRef.current = { id: node.id, offsetX: x - node.x, offsetY: y - node.y, moved: false };
    canvasRef.current.setPointerCapture(e.pointerId);
  };

  // เริ่มย่อ-ขยายเมื่อกดที่จุดดึง
  const handleResizePointerDown = (e, node, handle) => {
    e.stopPropagation();
    e.preventDefault();
    pushHistory();

    const { x, y } = getPoint(e);
    const nodeEl = e.currentTarget.closest('[data-node]');
    const rect = nodeEl?.getBoundingClientRect();

    const fallbackSize =
      node.type === 'shape'
        ? DEFAULT_SHAPE_SIZE[node.shapeType] || DEFAULT_SHAPE_SIZE.rect
        : { width: rect?.width || 100, height: rect?.height || 28 };

    resizeRef.current = {
      id: node.id,
      type: node.type,
      shapeType: node.shapeType,
      handle,
      startX: x,
      startY: y,
      origX: node.x,
      origY: node.y,
      origW: node.type === 'shape' ? node.width || fallbackSize.width : rect?.width || 100,
      origH: node.type === 'shape' ? node.height || fallbackSize.height : rect?.height || 28,
      origFontSize: node.fontSize || 16,
    };

    canvasRef.current.setPointerCapture(e.pointerId);
  };

  const updateText = (id, text) =>
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, text } : n)));

  const finishEditing = (node) => {
    setEditingId(null);
    if (!node.text.trim()) {
      const fallback =
        node.type === 'shape'
          ? 'ความคิดใหม่'
          : node.type === 'comment'
          ? 'ความคิดเห็นใหม่'
          : 'ข้อความใหม่';
      updateText(node.id, fallback);
    }
  };

  const getNodeClasses = (node) => {
    if (node.type === 'shape') {
      const colorObj = COLORS.find((c) => c.id === node.color) || COLORS[0];
      if (node.shapeType === 'circle') {
        return `${colorObj.shape} border-2 rounded-full p-3 flex items-center justify-center text-center font-semibold shadow-xs`;
      }
      if (node.shapeType === 'triangle') {
        return `${colorObj.text} flex items-end justify-center text-center font-semibold`;
      }
      return `${colorObj.shape} border-2 rounded-2xl px-4 py-2 flex items-center justify-center text-center font-semibold shadow-xs`;
    }
    if (node.type === 'comment') {
      return 'bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl rounded-bl-sm px-3.5 py-2.5 min-w-[140px] max-w-[240px] shadow-sm';
    }
    return 'px-2 py-1 text-slate-800 font-medium';
  };

  const getNodeStyle = (node) => {
    const base = { left: node.x, top: node.y };

    if (node.type === 'shape') {
      const fallback = DEFAULT_SHAPE_SIZE[node.shapeType] || DEFAULT_SHAPE_SIZE.rect;
      const w = node.width || fallback.width;
      const h = node.height || fallback.height;

      if (node.shapeType === 'triangle') {
        return {
          ...base,
          width: w,
          height: h,
          paddingBottom: Math.max(8, Math.round(h * 0.16)),
          paddingLeft: Math.max(8, Math.round(w * 0.14)),
          paddingRight: Math.max(8, Math.round(w * 0.14)),
        };
      }

      return { ...base, width: w, height: h };
    }

    if (node.type === 'text') {
      return {
        ...base,
        fontSize: `${node.fontSize || 16}px`,
        lineHeight: 1.3,
      };
    }

    return base;
  };

  const cursorClass =
    activeTool === 'select'
      ? 'cursor-default'
      : activeTool === 'text'
      ? 'cursor-text'
      : 'cursor-crosshair';

  const currentToolObj = TOOLS.find((t) => t.id === activeTool) || TOOLS[0];
  const showColorPicker = activeTool === 'shape' || activeTool === 'draw';

  return (
    <div
      className="flex-1 min-h-0 relative overflow-hidden bg-[#F4F8FF]"
      style={{
        backgroundImage: 'radial-gradient(#BFD7FF 1.5px, transparent 1.5px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* แถบคำแนะนำการใช้งานด้านบน */}
      <div
        data-toolbar
        className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-2 bg-white/90 backdrop-blur-xs border border-blue-100 rounded-full px-4 py-1.5 shadow-xs text-xs text-slate-600"
      >
        <span className="w-2 h-2 rounded-full bg-blue-500" />
        <span>{currentToolObj.hint}</span>
      </div>

      {/* พื้นที่ไวท์บอร์ด */}
      <div
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        className={`absolute inset-0 touch-none ${cursorClass}`}
      >
        {/* เส้นที่วาดด้วยปากกา */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {strokes.map((s) => (
            <polyline
              key={s.id}
              points={s.points.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke={s.color || '#2563EB'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        {/* กล่องความคิด / ข้อความ / ความคิดเห็น */}
        {nodes.map((node) => {
          const isEditing = editingId === node.id;
          const isSelected = selectedId === node.id;
          const isTriangle = node.type === 'shape' && node.shapeType === 'triangle';
          const isResizable = node.type === 'shape' || node.type === 'text';
          const colorObj = COLORS.find((c) => c.id === node.color) || COLORS[0];
          const handles = node.type === 'shape' ? SHAPE_HANDLES : TEXT_HANDLES;

          return (
            <div
              key={node.id}
              data-node
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              onDoubleClick={() => {
                setEditingId(node.id);
                setSelectedId(node.id);
              }}
              style={getNodeStyle(node)}
              className={`absolute select-none transition-shadow ${
                node.type === 'text' ? '' : 'text-sm'
              } ${activeTool === 'select' ? 'cursor-move' : ''} ${getNodeClasses(node)} ${
                isSelected && !isResizable
                  ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-[#F4F8FF]'
                  : ''
              }`}
            >
              {/* กรอบเส้นประ + จุดดึงย่อ-ขยายสำหรับ Shape และ Text */}
              {isSelected && !isEditing && isResizable && (
                <div className="absolute -inset-1 border-[1.5px] border-dashed border-blue-500 rounded-lg pointer-events-none z-20">
                  {handles.map((h) => (
                    <span
                      key={h.id}
                      data-resize-handle
                      onPointerDown={(e) => handleResizePointerDown(e, node, h.id)}
                      className={`pointer-events-auto absolute w-3 h-3 rounded-full bg-white border-2 border-blue-600 shadow-xs hover:scale-125 transition-transform touch-none ${h.className}`}
                    />
                  ))}
                </div>
              )}

              {/* พื้นหลัง SVG สำหรับรูปสามเหลี่ยม (ปรับสัดส่วนตามขนาดได้) */}
              {isTriangle && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                  viewBox="0 0 144 126"
                  preserveAspectRatio="none"
                >
                  <polygon
                    points="72,6 138,120 6,120"
                    fill={colorObj.fill}
                    stroke={isSelected ? '#2563EB' : colorObj.stroke}
                    strokeWidth={isSelected ? '2.5' : '2.2'}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}

              {/* ปุ่มลบด้านบนกึ่งกลางเมื่อเลือกกล่อง (ไม่ทับจุดดึงมุม) */}
              {isSelected && !isEditing && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteById(node.id);
                  }}
                  title="ลบ"
                  aria-label="ลบ"
                  className="absolute -top-9 left-1/2 -translate-x-1/2 z-30 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 shadow-xs flex items-center justify-center cursor-pointer transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="relative z-10 w-full">
                {node.type === 'comment' && (
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-4 h-4 rounded-full bg-amber-400 text-[9px] font-bold text-slate-900 flex items-center justify-center">
                      N
                    </span>
                    <span className="text-[10px] font-semibold text-amber-800/80">ความคิดเห็น</span>
                  </div>
                )}

                {isEditing ? (
                  <input
                    autoFocus
                    value={node.text}
                    placeholder={PLACEHOLDER[node.type]}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => updateText(node.id, e.target.value)}
                    onBlur={() => finishEditing(node)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
                    }}
                    style={
                      node.type === 'text'
                        ? {
                            fontSize: `${node.fontSize || 16}px`,
                            width: `${Math.max((node.text || '').length + 2, 8)}ch`,
                          }
                        : undefined
                    }
                    className={`bg-transparent outline-none text-inherit select-text ${
                      node.type === 'shape'
                        ? 'w-full text-center text-sm'
                        : node.type === 'comment'
                        ? 'w-36 text-sm'
                        : 'min-w-[80px]'
                    }`}
                  />
                ) : (
                  <span className="break-words leading-snug whitespace-pre-wrap">
                    {node.text}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* แถบเครื่องมือลอยด้านซ้าย (ธีม Blue-White) */}
      <div
        data-toolbar
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 flex items-start gap-2.5 z-10"
      >
        <div className="bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-2xl p-2 flex flex-col items-center gap-1.5 shadow-md">
          {TOOLS.map(({ id, icon: Icon, title }) => {
            const isActive = activeTool === id;
            return (
              <button
                key={id}
                type="button"
                title={title}
                aria-label={title}
                onClick={() => setActiveTool(id)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs shadow-blue-600/25'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2]" />
              </button>
            );
          })}

          <div className="w-6 h-px bg-slate-200 my-1" />

          <button
            type="button"
            title="ย้อนกลับ"
            aria-label="ย้อนกลับ"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <Undo2 className="w-5 h-5" />
          </button>

          <button
            type="button"
            title="ล้างกระดานทั้งหมด"
            aria-label="ล้างกระดานทั้งหมด"
            disabled={nodes.length === 0 && strokes.length === 0}
            onClick={handleClear}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* แถบเลือกรูปทรง + เลือกสี */}
        {showColorPicker && (
          <div className="bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-2xl p-2 flex flex-col items-center gap-2 shadow-md">
            {/* ตัวเลือกรูปทรง (แสดงเฉพาะตอนเลือก Shape) */}
            {activeTool === 'shape' && (
              <>
                {SHAPE_TYPES.map(({ id, icon: Icon, title }) => (
                  <button
                    key={id}
                    type="button"
                    title={title}
                    aria-label={title}
                    onClick={() => setActiveShape(id)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition ${
                      activeShape === id
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[2.2]" />
                  </button>
                ))}
                <div className="w-5 h-px bg-slate-200 my-0.5" />
              </>
            )}

            {/* ตัวเลือกสี */}
            {COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveColor(c.id)}
                aria-label={`เลือกสี ${c.id}`}
                className={`w-6 h-6 rounded-full ${c.dot} cursor-pointer transition ${
                  activeColor === c.id
                    ? 'ring-2 ring-offset-2 ring-blue-500 scale-110'
                    : 'opacity-80 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}