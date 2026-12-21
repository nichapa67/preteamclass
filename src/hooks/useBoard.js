import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../lib/boardApi';
import { nextPosition, positionBefore } from '../lib/boardPosition';

function explain(e) {
  const code = e?.code || '';
  const msg = String(e?.message || '');
  if (code.startsWith('PGRST2') || code === '42P01' || code === '42883') {
    return 'ยังไม่ได้สร้างตารางบอร์ดใน Supabase กรุณารันไฟล์ boards.sql ก่อน';
  }
  if (msg.toLowerCase().includes('failed to fetch')) return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต';
  return 'บันทึกข้อมูลไม่สำเร็จ ระบบโหลดข้อมูลล่าสุดให้แล้ว กรุณาลองใหม่อีกครั้ง';
}

// โหลดบอร์ดจาก Supabase และให้ฟังก์ชันแก้ไขที่อัปเดตหน้าจอทันที แล้วบันทึกตามหลัง
export function useBoard({ key, name }) {
  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const columnsRef = useRef(columns);
  useEffect(() => {
    columnsRef.current = columns;
  }, [columns]);

  const load = useCallback(
    async (keepError = false) => {
      try {
        if (!keepError) setError('');
        const b = await api.getOrCreateBoard(key, name);
        const cols = await api.fetchColumns(b.id);
        setBoard(b);
        setColumns(cols);
      } catch (e) {
        console.error(e);
        setError(explain(e));
      } finally {
        setLoading(false);
      }
    },
    [key, name]
  );

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  // บันทึกลงฐานข้อมูล ถ้าพลาดให้แจ้งและโหลดข้อมูลจริงกลับมาแทนที่
  const persist = useCallback(
    async (remote) => {
      try {
        await remote();
      } catch (e) {
        console.error(e);
        setError(explain(e));
        await load(true);
      }
    },
    [load]
  );

  const addColumn = useCallback(
    (title) => {
      if (!board) return;
      const col = {
        id: crypto.randomUUID(),
        kind: 'custom',
        title,
        position: columnsRef.current.length
          ? Math.max(...columnsRef.current.map((c) => c.position ?? 0)) + 1000
          : 1000,
        cards: [],
      };
      setColumns((prev) => [...prev, col]);
      persist(() => api.insertColumn(board.id, col));
    },
    [board, persist]
  );

  const deleteColumn = useCallback(
    (columnId) => {
      setColumns((prev) => prev.filter((c) => c.id !== columnId));
      persist(() => api.deleteColumn(columnId));
    },
    [persist]
  );

  const addCard = useCallback(
    (columnId, card) => {
      const col = columnsRef.current.find((c) => c.id === columnId);
      if (!col || !board) return;
      const full = { ...card, id: crypto.randomUUID(), position: nextPosition(col.cards) };
      setColumns((prev) =>
        prev.map((c) => (c.id === columnId ? { ...c, cards: [...c.cards, full] } : c))
      );
      persist(() => api.insertCard(board.id, columnId, full));
    },
    [board, persist]
  );

  const saveCard = useCallback(
    (columnId, updated) => {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId
            ? {
                ...col,
                cards: col.cards.map((c) =>
                  c.id === updated.id ? { ...c, ...updated, position: c.position } : c
                ),
              }
            : col
        )
      );
      persist(() => api.updateCard(updated));
    },
    [persist]
  );

  const moveCard = useCallback(
    (fromColId, toColId, cardId, beforeCardId = null) => {
      if (beforeCardId === cardId) return; // วางทับตัวเอง = ไม่ต้องทำอะไร
      const cols = columnsRef.current;
      const from = cols.find((c) => c.id === fromColId);
      const to = cols.find((c) => c.id === toColId);
      const card = from?.cards.find((c) => c.id === cardId);
      if (!card || !to) return;

      const position = positionBefore(
        to.cards.filter((c) => c.id !== cardId),
        beforeCardId
      );
      const moved = { ...card, position };

      setColumns((prev) =>
        prev.map((col) => {
          if (col.id === fromColId && fromColId !== toColId) {
            return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
          }
          if (col.id === toColId) {
            const rest = col.cards.filter((c) => c.id !== cardId);
            const idx = beforeCardId ? rest.findIndex((c) => c.id === beforeCardId) : -1;
            if (idx === -1) rest.push(moved);
            else rest.splice(idx, 0, moved);
            return { ...col, cards: rest };
          }
          return col;
        })
      );
      persist(() => api.moveCardRow(cardId, toColId, position));
    },
    [persist]
  );

  const reload = useCallback(() => {
    setLoading(true);
    return load();
  }, [load]);

  return {
    board,
    columns,
    loading,
    error,
    clearError: () => setError(''),
    reload,
    addColumn,
    deleteColumn,
    addCard,
    saveCard,
    moveCard,
  };
}