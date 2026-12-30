// src/pages/AuthPage.jsx
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerUser, loginUser, signInWithGoogle, resetPassword, getUserProfile } from '../services/authService';
import Kite, { KITE as K } from '../components/site/Kite';
import LazyVideo from '../components/shared/LazyVideo';
import '../styles/site.css';

const COPY = {
  login: { title: 'Welcome back', text: 'Sign in to book classes and follow your progress.', action: 'Sign in' },
  signup: { title: 'Join Vigour', text: 'Create an account to book classes and follow your progress.', action: 'Create account' },
  forgot: { title: 'Reset password', text: 'We’ll send you a reset link.', action: 'Send reset link' },
};

function Field({ id, label, error, children, ...input }) {
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="field-wrap">
        <input id={id} className="field" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...input} />
        {children}
      </div>
      {error && <p id={`${id}-error`} className="error">{error}</p>}
    </div>
  );
}

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (tab === 'signup' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^\S+@\S+\.\S+$/)) e.email = 'Enter a valid email';
    if (tab !== 'forgot') {
      if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
      if (tab === 'signup' && form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (tab === 'login') {
        const user = await loginUser({ email: form.email, password: form.password });
        const profile = await getUserProfile(user.uid);
        toast.success('Welcome back!');
        navigate(profile?.role === 'admin' ? '/admin' : '/dashboard');
      } else if (tab === 'signup') {
        await registerUser({ name: form.name, email: form.email, password: form.password });
        toast.success('Account created! Welcome to Vigour');
        navigate('/dashboard');
      } else {
        await resetPassword(form.email);
        toast.success('Reset link sent! Check your inbox.');
        setTab('login');
      }
    } catch (err) {
      const code = err.code || '';
      const msg = (code.includes('user-not-found') || code.includes('invalid-credential') || code.includes('invalid-email'))
        ? 'Invalid email or password'
        : code.includes('wrong-password') ? 'Incorrect password'
        : code.includes('email-already-in-use') ? 'Email already registered'
        : code.includes('too-many-requests') ? 'Too many attempts. Please try again later.'
        : err.message?.includes('already booked') ? err.message
        : `Something went wrong (${code || err.message})`;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      const profile = await getUserProfile(user.uid);
      toast.success('Welcome to Vigour!');
      navigate(profile?.role === 'admin' ? '/admin' : '/dashboard');
    } catch {
      toast.error('Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const field = (k) => ({ id: `auth-${k}`, value: form[k], error: errors[k], onChange: (e) => set(k, e.target.value) });
  const copy = COPY[tab];

  return (
    <div className="vp auth">
      <aside className="auth-sky">
        <div className="auth-kite">
          <Kite colors={[K.marigold, K.magenta, K.lime, K.orange, K.magenta]} style={{ '--tilt': '11deg' }}>
            <LazyVideo src="/site/reformer.mp4" poster="/site/reformer-poster.jpg" label="Members training on the reformers at the studio" />
          </Kite>
        </div>
        <blockquote>
          <p>In 10 sessions you will feel the difference. In 20 you will see the difference.</p>
          <footer>Joseph Pilates</footer>
        </blockquote>
      </aside>

      <main className="auth-main">
        <a href="/" className="auth-logo"><img src="/logo-small.png" width="160" height="106" alt="Vigour Pilates Studio, home" /></a>
        <h1>{copy.title}</h1>
        <p className="lede">{copy.text}</p>

        <form onSubmit={handleSubmit} noValidate>
          {tab === 'signup' && <Field {...field('name')} label="Full name" autoComplete="name" />}
          <Field {...field('email')} label="Email address" type="email" autoComplete="email" />
          {tab !== 'forgot' && (
            <Field {...field('password')} label="Password" type={showPass ? 'text' : 'password'} autoComplete={tab === 'login' ? 'current-password' : 'new-password'}>
              <button type="button" className="field-eye" aria-label={showPass ? 'Hide password' : 'Show password'} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
              </button>
            </Field>
          )}
          {tab === 'signup' && <Field {...field('confirmPassword')} label="Confirm password" type={showPass ? 'text' : 'password'} autoComplete="new-password" />}
          {tab === 'login' && <button type="button" className="link auth-forgot" onClick={() => setTab('forgot')}>Forgot password?</button>}

          <button type="submit" disabled={loading} className="btn btn-ink btn-wide">{loading ? 'One moment…' : copy.action}</button>
          {tab !== 'forgot' && (
            <button type="button" onClick={handleGoogle} disabled={loading} className="btn btn-plain btn-wide">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18Z"/>
              <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17Z"/>
              <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07Z"/>
              <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.31Z"/>
              </svg>
              Continue with Google
            </button>
          )}
        </form>

        <p className="auth-switch">
          {tab === 'login'
            ? <>Don’t have an account? <button type="button" className="link" onClick={() => setTab('signup')}>Sign up</button></>
            : <>Already have an account? <button type="button" className="link" onClick={() => setTab('login')}>Sign in</button></>}
        </p>
      </main>
    </div>
  );
}
