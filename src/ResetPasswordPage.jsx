import { useState } from 'react';
import AuthLayout from './AuthLayout';
import { PasswordField, Alert, PrimaryButton } from './components/auth/LoginPage';
import { useAuth } from '../../context/useAuth';
import { validatePassword, friendlyAuthError } from '../../lib/authHelpers';

// แสดงเมื่อผู้ใช้เปิดลิงก์ "ลืมรหัสผ่าน" จากอีเมล
export default function ResetPasswordPage() {
  const { updatePassword, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const errs = {};
    const pwErr = validatePassword(password);
    if (pwErr) errs.password = pwErr;
    else if (password !== confirm) errs.confirm = 'รหัสผ่านไม่ตรงกัน';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await updatePassword(password); // สำเร็จแล้วเข้าหน้าหลักอัตโนมัติ
    } catch (err) {
      setFormError(friendlyAuthError(err));
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold">ตั้งรหัสผ่านใหม่</h1>
      <p className="mt-1 text-sm text-gray-500">กรอกรหัสผ่านใหม่สำหรับบัญชีของคุณ</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <PasswordField
          id="new-password" label="รหัสผ่านใหม่" autoComplete="new-password"
          placeholder="อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข"
          value={password} error={errors.password}
          onChange={(e) => { setPassword(e.target.value); setErrors({}); setFormError(''); }}
        />
        <PasswordField
          id="confirm-password" label="ยืนยันรหัสผ่านใหม่" autoComplete="new-password"
          placeholder="กรอกรหัสผ่านอีกครั้ง"
          value={confirm} error={errors.confirm}
          onChange={(e) => { setConfirm(e.target.value); setErrors({}); setFormError(''); }}
        />

        {formError && <Alert>{formError}</Alert>}

        <PrimaryButton type="submit" loading={loading}>บันทึกรหัสผ่านใหม่</PrimaryButton>
      </form>

      <button
        type="button"
        onClick={signOut}
        className="mt-6 w-full text-center text-sm text-gray-500 hover:text-gray-700"
      >
        ยกเลิก
      </button>
    </AuthLayout>
  );
}
