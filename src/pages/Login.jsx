import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CircleHelp, Eye, EyeOff, Headset, Lock, LogIn, ShieldCheck, User, UserLock } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import PlantHero from '../components/PlantHero.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '', remember: true });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  const to = location.state?.from?.pathname || '/';
  if (user) return <Navigate to={to} replace />;

  const set = (k) => (e) => {
    setForm({ ...form, [k]: k === 'remember' ? e.target.checked : e.target.value });
    setError('');
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) return setError('សូមបញ្ចូលឈ្មោះអ្នកប្រើប្រាស់ និងពាក្យសម្ងាត់');
    setBusy(true);
    setTimeout(() => {
      if (login(form.username, form.password, form.remember)) {
        navigate(to, { replace: true });
      } else {
        setBusy(false);
        setError('ឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ');
        setForm((f) => ({ ...f, password: '' }));
      }
    }, 450);
  };

  return (
    <div className="login-page">
      <header className="login-top">
        <div className="login-brand">
          <Logo size={44} />
          <span className="brand-name">AquaFlow</span>
          <span className="brand-divider" />
          <div className="login-brand-sub">
            <span>ប្រព័ន្ធគ្រប់គ្រងរោងចក្រផលិតទឹកស្អាត</span>
            <small>Clean Water Treatment Plant Management System</small>
          </div>
        </div>
        <svg className="login-wave" viewBox="0 0 600 74" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 74 C120 70 160 20 300 34 S470 70 600 8 V74Z" fill="rgba(40,150,240,.35)" />
          <path d="M120 74 C240 66 330 30 430 40 S560 40 600 20 V74Z" fill="rgba(90,200,255,.35)" />
        </svg>
      </header>

      <main className="login-main">
        <section className="login-hero">
          <PlantHero />
          <div className="hero-shade" />
          <div className="hero-text">
            <p className="hero-small">សូមស្វាគមន៍មកកាន់</p>
            <h1>ប្រព័ន្ធគ្រប់គ្រង <span>AquaFlow</span></h1>
            <p className="hero-sub">ប្រព័ន្ធគ្រប់គ្រងរោងចក្រផលិតទឹកស្អាត</p>
            <p className="hero-desc">
              ចូលប្រើប្រាស់ប្រព័ន្ធដោយសុវត្ថិភាព សម្រាប់អ្នកគ្រប់គ្រង និងបុគ្គលិកក្នុងការគ្រប់គ្រង
              ផលិតកម្ម គុណភាពទឹក ស្តុកសារធាតុគីមី និងថាមពល ប្រកបដោយប្រសិទ្ធភាព។
            </p>
          </div>
          <svg className="hero-wave" viewBox="0 0 880 140" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 80 C140 30 260 120 420 90 S720 20 880 70 V140 H0Z" fill="rgba(255,255,255,.55)" />
            <path d="M0 110 C160 70 300 140 460 115 S740 70 880 105 V140 H0Z" fill="#f4f9ff" />
          </svg>
        </section>

        <section className="login-card">
          <div className="login-icon"><UserLock size={46} /></div>
          <h2>ចូលប្រើប្រព័ន្ធ</h2>
          <p className="login-sub">ប្រព័ន្ធគ្រប់គ្រងរោងចក្រព្យាបាលទឹកស្អាត AquaFlow</p>

          <form onSubmit={submit} noValidate>
            <label className="field">
              <User size={20} />
              <input type="text" autoComplete="username" autoFocus placeholder="ឈ្មោះអ្នកប្រើប្រាស់ ឬ អ៊ីមែល"
                value={form.username} onChange={set('username')} aria-label="ឈ្មោះអ្នកប្រើប្រាស់" aria-invalid={!!error} />
            </label>
            <label className="field">
              <Lock size={20} />
              <input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="ពាក្យសម្ងាត់"
                value={form.password} onChange={set('password')} aria-label="ពាក្យសម្ងាត់" aria-invalid={!!error} />
              <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}>
                {show ? <Eye size={22} /> : <EyeOff size={22} />}
              </button>
            </label>

            {error && <div className="login-error" role="alert">{error}</div>}

            <div className="login-row">
              <label className="check">
                <input type="checkbox" checked={form.remember} onChange={set('remember')} />
                <span>ចងចាំខ្ញុំលើឧបករណ៍នេះ</span>
              </label>
              <button type="button" className="forgot" onClick={() => setHelp((h) => !h)}>
                <CircleHelp size={20} /> ភ្លេចពាក្យសម្ងាត់?
              </button>
            </div>
            {help && <div className="login-help">សូមទាក់ទងអ្នកគ្រប់គ្រងប្រព័ន្ធ ដើម្បីកំណត់ពាក្យសម្ងាត់ឡើងវិញ៖ support@aquaflow.kh</div>}

            <button type="submit" className="login-submit" disabled={busy}>
              <LogIn size={22} /> {busy ? 'កំពុងចូល...' : 'ចូលប្រើប្រព័ន្ធ'}
            </button>
          </form>

          <div className="login-notice">
            <ShieldCheck size={26} />
            <span>គណនីអ្នកប្រើនឹងត្រូវបានពិនិត្យដោយស្វ័យប្រវត្តិបន្ទាប់ពីចូលប្រើប្រាស់</span>
          </div>
        </section>
      </main>

      <footer className="login-foot">
        <span>© 2026 AquaFlow. រក្សាសិទ្ធិគ្រប់យ៉ាង។ ប្រព័ន្ធគ្រប់គ្រងរោងចក្រផលិតទឹកស្អាត</span>
        <span className="support"><Headset size={20} /> ទំនាក់ទំនងគាំទ្រ: support@aquaflow.kh <i>|</i> 012 345 678</span>
      </footer>
    </div>
  );
}
