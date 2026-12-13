const DISPOSABLE_DOMAINS = [
  'mailinator.com', 'guerrillamail.com', '10minutemail.com', 'tempmail.com',
  'temp-mail.org', 'yopmail.com', 'trashmail.com', 'sharklasers.com',
  'getnada.com', 'dispostable.com', 'maildrop.cc',
];

export function validateEmail(email) {
  const v = email.trim().toLowerCase();
  if (!v) return 'กรุณากรอกอีเมล';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'รูปแบบอีเมลไม่ถูกต้อง';
  if (DISPOSABLE_DOMAINS.includes(v.split('@')[1])) {
    return 'ไม่รองรับอีเมลชั่วคราว กรุณาใช้อีเมลที่ใช้งานจริง';
  }
  return '';
}

export function validatePassword(pw) {
  if (pw.length < 8) return 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
    return 'รหัสผ่านต้องมีทั้งตัวอักษรและตัวเลข';
  }
  return '';
}

export function friendlyAuthError(err) {
  const code = err?.code || '';
  const msg = (err?.message || '').toLowerCase();

  if (code === 'invalid_credentials' || msg.includes('invalid login credentials'))
    return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
  if (code === 'email_not_confirmed' || msg.includes('email not confirmed'))
    return 'ยังไม่ได้ยืนยันอีเมล กรุณากดลิงก์ในอีเมลที่เราส่งให้ก่อนเข้าสู่ระบบ';
  if (code === 'already_registered' || code === 'user_already_exists')
    return 'อีเมลนี้มีบัญชีอยู่แล้ว ลองเข้าสู่ระบบ หรือกด "ลืมรหัสผ่าน"';
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || msg.includes('rate limit'))
    return 'ส่งคำขอบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่';
  if (code === 'weak_password')
    return 'รหัสผ่านไม่ปลอดภัยพอ ลองเพิ่มความยาวหรือใช้อักขระที่หลากหลายขึ้น';
  if (code === 'same_password')
    return 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม';
  if (code === 'email_address_invalid' || msg.includes('email address') && msg.includes('invalid'))
    return 'อีเมลนี้ไม่สามารถใช้สมัครได้ กรุณาใช้อีเมลที่ใช้งานจริง';
  if (code === 'session_not_found' || code === 'refresh_token_not_found')
    return 'ลิงก์หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่';
  if (code === 'confirm_disabled')
    return 'ระบบตั้งค่าไม่ถูกต้อง: ต้องเปิด "Confirm email" ใน Supabase ก่อน';
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต';
  return 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
}
