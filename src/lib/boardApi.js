import { supabase } from './supabaseClient';
import { EMPTY_DEPENDENCIES } from './boardConstants';

// แปลงระหว่างแถวในฐานข้อมูล กับรูปแบบการ์ดที่ UI ใช้ 
function rowToCard(r) {
  const hasDeps = r.dependencies && Object.keys(r.dependencies).length > 0;
  return {
    id: r.id,
    title: r.title,
    priority: r.priority || '',
    startDate: r.start_date || '',
    dueDate: r.due_date || '',
    dueTime: r.due_time || '',
    subtasks: r.subtasks || [],
    assignees: r.assignees || [],
    files: r.files || [],
    dependencies: hasDeps ? r.dependencies : EMPTY_DEPENDENCIES,
    position: r.position ?? 0,
  };
}

// เฉพาะฟิลด์เนื้อหา (ไม่รวม id/ตำแหน่ง/ลิสต์)
function cardContentToRow(c) {
  return {
    title: String(c.title ?? '').trim(),
    priority: c.priority || '',
    start_date: c.startDate || null,
    due_date: c.dueDate || null,
    due_time: c.dueTime || '',
    subtasks: c.subtasks || [],
    assignees: c.assignees || [],
    files: c.files || [],
    dependencies: c.dependencies || {},
  };
}

const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};

//บอร์ด 
export async function getOrCreateBoard(key, name) {
  const data = check(await supabase.rpc('get_or_create_board', { p_key: key, p_name: name }));
  return Array.isArray(data) ? data[0] : data;
}

// รายการบอร์ดทั้งหมดที่ผู้ใช้เป็นเจ้าของหรือสมาชิก (RLS กรองให้เอง) ใช้แสดงในหน้า "งานของฉัน"
export async function listBoards() {
  return check(
    await supabase
      .from('boards')
      .select('id, name, external_key, subject, due_date, work_type, files, status, created_at')
      .order('created_at', { ascending: false })
  );
}

// สร้างบอร์ดใหม่ (trigger ใน DB จะเพิ่มเจ้าของเป็นแอดมินและสร้าง 3 ลิสต์เริ่มต้นให้)
export async function createBoard({ name, externalKey, subject, dueDate, workType, files }) {
  return check(
    await supabase
      .from('boards')
      .insert({
        name: String(name ?? '').trim().slice(0, 200),
        external_key: externalKey,
        subject: subject || null,
        due_date: dueDate || null,
        work_type: workType === 'individual' ? 'individual' : 'group',
        files: files || [],
      })
      .select()
      .single()
  );
}

export async function fetchColumns(boardId) {
  const data = check(
    await supabase
      .from('board_columns')
      .select('*, board_cards(*)')
      .eq('board_id', boardId)
      .order('position', { ascending: true })
  );
  return data.map((col) => ({
    id: col.id,
    kind: col.kind,
    title: col.title,
    position: col.position,
    cards: (col.board_cards || []).map(rowToCard).sort((a, b) => a.position - b.position),
  }));
}

//ลิสต์ 
export async function insertColumn(boardId, col) {
  check(
    await supabase.from('board_columns').insert({
      id: col.id,
      board_id: boardId,
      title: col.title,
      kind: 'custom',
      position: col.position,
    })
  );
}

export async function deleteColumn(columnId) {
  check(await supabase.from('board_columns').delete().eq('id', columnId));
}

//การ์ด 
export async function insertCard(boardId, columnId, card) {
  check(
    await supabase.from('board_cards').insert({
      id: card.id,
      board_id: boardId,
      column_id: columnId,
      position: card.position,
      ...cardContentToRow(card),
    })
  );
}

export async function updateCard(card) {
  check(await supabase.from('board_cards').update(cardContentToRow(card)).eq('id', card.id));
}

export async function moveCardRow(cardId, columnId, position) {
  check(
    await supabase.from('board_cards').update({ column_id: columnId, position }).eq('id', cardId)
  );
}