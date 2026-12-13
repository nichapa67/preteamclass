import { useEffect, useState } from 'react';
import {
  Mail, Lock, User, Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2, AlertCircle,
} from 'lucide-react';
import AuthLayout from './AuthLayout';
import { useAuth } from '../../context/useAuth';
import { validateEmail, validatePassword, friendlyAuthError } from '../../lib/authHelpers';

const inputBase =
  'w-full rounded-xl border bg-slate-50/50 pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 ' +
  'transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function TextField({ id, label, icon: Icon, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          aria-invalid={!!error}
          className={`${inputBase} ${error ? 'border-red-400' : 'border-gray-300'}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function PasswordField({ id, label, error, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={!!error}
          className={`${inputBase} pr-10 ${error ? 'border-red-400' : 'border-gray-300'}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  const isError = kind === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${
        isError ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
      }`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function PrimaryButton({ loading, children, ...props }) {
  return (
    <button
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 shadow-sm shadow-blue-600/20 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      {...props}
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

function BackLink({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
    >
      <ArrowLeft size={16} /> {children}
    </button>
  );
}

export default function LoginPage() {
  // เพิ่ม signInWithGoogle จาก AuthContext
  const { signIn, signUp, signInWithGoogle, resendConfirmation, sendPasswordReset } = useAuth();

  // mode: login | register | forgot | check-email | reset-sent
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: '' }));
    setFormError('');
  };

  const go = (next) => {
    setMode(next);
    setErrors({});
    setFormError('');
    setNotice('');
    setNeedsConfirm(false);
    setForm((f) => ({ ...f, password: '', confirm: '' }));
  };

  const handleGoogleLogin = async () => {
    if (!signInWithGoogle) {
      setFormError('ยังไม่ได้ตั้งค่าการเข้าสู่ระบบด้วย Google ใน AuthContext');
      return;
    }
    setGoogleLoading(true);
    setFormError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setFormError(friendlyAuthError(err));
      setGoogleLoading(false);
    }
  };

  const handleLogin = async () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'กรุณากรอกอีเมล';
    if (!form.password) errs.password = 'กรุณากรอกรหัสผ่าน';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await signIn(form);
    } catch (err) {
      if (err.code === 'email_not_confirmed') setNeedsConfirm(true);
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'กรุณากรอกชื่อที่ใช้แสดง';
    const emailErr = validateEmail(form.email);
    if (emailErr) errs.email = emailErr;
    const pwErr = validatePassword(form.password);
    if (pwErr) errs.password = pwErr;
    if (!errs.password && form.password !== form.confirm) errs.confirm = 'รหัสผ่านไม่ตรงกัน';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await signUp({ email: form.email, password: form.password, displayName: form.name });
      setCooldown(60);
      setMode('check-email');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    const emailErr = validateEmail(form.email);
    if (emailErr) return setErrors({ email: emailErr });

    setLoading(true);
    try {
      await sendPasswordReset(form.email);
      setCooldown(60);
      setMode('reset-sent');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !form.email.trim()) return;
    setLoading(true);
    setFormError('');
    try {
      await resendConfirmation(form.email);
      setNotice('ส่งอีเมลยืนยันอีกครั้งแล้ว');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setCooldown(60);
      setLoading(false);
    }
  };

  const handleResendReset = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    setFormError('');
    try {
      await sendPasswordReset(form.email);
      setNotice('ส่งลิงก์อีกครั้งแล้ว');
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setCooldown(60);
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    if (mode === 'login') handleLogin();
    else if (mode === 'register') handleRegister();
    else if (mode === 'forgot') handleForgot();
  };

  const resendLabel = (base) => (cooldown > 0 ? `${base} (รอ ${cooldown} วินาที)` : base);

  // ---------- หน้าแจ้งผล ----------
  if (mode === 'check-email') {
    return (
      <AuthLayout>
        <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
          <Mail size={28} />
        </div>
        <h1 className="text-2xl font-semibold">ตรวจสอบอีเมลของคุณ</h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          เราส่งลิงก์ยืนยันไปที่ <span className="font-medium text-gray-800 break-all">{form.email.trim()}</span>{' '}
          กดลิงก์ในอีเมลเพื่อเปิดใช้งานบัญชี หากไม่พบ ให้ตรวจสอบในจดหมายขยะ
        </p>
        <div className="mt-6 space-y-3">
          {notice && <Alert kind="success">{notice}</Alert>}
          {formError && <Alert>{formError}</Alert>}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งอีเมลอีกครั้ง')}
          </button>
          <button
            type="button"
            onClick={() => go('login')}
            className="w-full text-sm text-blue-600 hover:underline py-1"
          >
            กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </AuthLayout>
    );
  }

  if (mode === 'reset-sent') {
    return (
      <AuthLayout>
        <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
          <Mail size={28} />
        </div>
        <h1 className="text-2xl font-semibold">ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว</h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          หาก <span className="font-medium text-gray-800 break-all">{form.email.trim()}</span> มีบัญชีอยู่ในระบบ
          คุณจะได้รับอีเมลสำหรับตั้งรหัสผ่านใหม่ภายในไม่กี่นาที
        </p>
        <div className="mt-6 space-y-3">
          {notice && <Alert kind="success">{notice}</Alert>}
          {formError && <Alert>{formError}</Alert>}
          <button
            type="button"
            onClick={handleResendReset}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งลิงก์อีกครั้ง')}
          </button>
          <button
            type="button"
            onClick={() => go('login')}
            className="w-full text-sm text-blue-600 hover:underline py-1"
          >
            กลับไปเข้าสู่ระบบ
          </button>
        </div>
      </AuthLayout>
    );
  }

  // ---------- ฟอร์ม ----------
  const titles = {
    login: ['เข้าสู่ระบบ', 'ยินดีต้อนรับเข้าสู่ TEAMCLASS ด้วยบัญชีของคุณ'],
    register: ['สร้างบัญชี', 'ใช้อีเมลที่ใช้งานจริง เราจะส่งลิงก์ยืนยันให้'],
    forgot: ['ลืมรหัสผ่าน', 'กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้'],
  };
  const [title, subtitle] = titles[mode];

  return (
    <AuthLayout>
      {mode === 'forgot' && <BackLink onClick={() => go('login')}>กลับไปเข้าสู่ระบบ</BackLink>}

      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>

      {/* ปุ่ม Google + เส้นคั่น (แสดงเฉพาะหน้าเข้าสู่ระบบและสมัครสมาชิก) */}
      {mode !== 'forgot' && (
        <div className="mt-6">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-slate-700 font-medium text-sm py-2.5 shadow-xs transition-all cursor-pointer"
          >
            {googleLoading ? <Loader2 size={18} className="animate-spin text-slate-500" /> : <GoogleIcon />}
            <span>ดำเนินการต่อด้วย Google</span>
          </button>

          <div className="relative my-5 flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-xs text-slate-400">หรือใช้อีเมล</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className={mode === 'forgot' ? 'mt-6 space-y-4' : 'space-y-4'}>
        {mode === 'register' && (
          <TextField
            id="name" label="ชื่อที่ใช้แสดง" icon={User} autoComplete="name"
            placeholder="เช่น สมชาย ใจดี" value={form.name} onChange={set('name')} error={errors.name}
          />
        )}

        <TextField
          id="email" label="อีเมล" icon={Mail} type="email" autoComplete="email"
          placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email}
        />

        {mode !== 'forgot' && (
          <div>
            <PasswordField
              id="password" label="รหัสผ่าน" error={errors.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข' : 'รหัสผ่านของคุณ'}
              value={form.password} onChange={set('password')}
            />
            {mode === 'login' && (
              <div className="mt-2 text-right">
                <button type="button" onClick={() => go('forgot')} className="text-sm text-blue-600 hover:underline">
                  ลืมรหัสผ่าน?
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'register' && (
          <PasswordField
            id="confirm" label="ยืนยันรหัสผ่าน" autoComplete="new-password"
            placeholder="กรอกรหัสผ่านอีกครั้ง" value={form.confirm} onChange={set('confirm')} error={errors.confirm}
          />
        )}

        {formError && <Alert>{formError}</Alert>}
        {notice && <Alert kind="success">{notice}</Alert>}

        {needsConfirm && (
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || loading}
            className="w-full rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resendLabel('ส่งอีเมลยืนยันอีกครั้ง')}
          </button>
        )}

        <PrimaryButton type="submit" loading={loading} disabled={loading || googleLoading}>
          {mode === 'login' && 'เข้าสู่ระบบ'}
          {mode === 'register' && 'สมัครสมาชิก'}
          {mode === 'forgot' && 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
        </PrimaryButton>
      </form>

      {mode !== 'forgot' && (
        <p className="mt-6 text-center text-sm text-gray-600">
          {mode === 'login' ? 'ยังไม่มีบัญชี?' : 'มีบัญชีอยู่แล้ว?'}{' '}
          <button
            type="button"
            onClick={() => go(mode === 'login' ? 'register' : 'login')}
            className="font-medium text-blue-600 hover:underline"
          >
            {mode === 'login' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
          </button>
        </p>
      )}
    </AuthLayout>
  );
}