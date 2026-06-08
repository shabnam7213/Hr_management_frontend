import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { FiUser, FiLock, FiEye, FiEyeOff, FiAlertCircle } from 'react-icons/fi';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === 'username') {
      setErrors(prev => ({
        ...prev,
        username: value.length > 0 && value.length < 3
          ? 'Username must be at least 3 characters' : ''
      }));
    }
    if (name === 'password') {
      setErrors(prev => ({
        ...prev,
        password: value.length > 0 && value.length < 6
          ? 'Password must be at least 6 characters' : ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!form.username || form.username.length < 3)
      newErrors.username = 'Username must be at least 3 characters';
    if (!form.password || form.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const response = await API.post('/auth/login', form);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('username', response.data.username);
      if (response.data.role === 'Admin') {
        navigate('/employees');
      } else {
        navigate('/my-profile');
      }
    } catch (error) {
      setApiError('Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>

      {/* LEFT */}
      <div style={s.left}>
        <svg width="180" height="150" viewBox="0 0 180 150" fill="none">
          <ellipse cx="90" cy="138" rx="65" ry="9" fill="rgba(255,255,255,0.1)"/>
          <circle cx="80" cy="36" r="24" fill="#fbbf24"/>
          <rect x="58" y="58" width="46" height="56" rx="10" fill="rgba(255,255,255,0.95)"/>
          <rect x="63" y="67" width="15" height="11" rx="3" fill="#4361ee" opacity="0.7"/>
          <rect x="82" y="67" width="16" height="5" rx="2" fill="#4361ee" opacity="0.3"/>
          <rect x="82" y="75" width="11" height="5" rx="2" fill="#4361ee" opacity="0.3"/>
          <rect x="63" y="84" width="35" height="4" rx="2" fill="#4361ee" opacity="0.2"/>
          <rect x="63" y="92" width="26" height="4" rx="2" fill="#4361ee" opacity="0.2"/>
          <path d="M106 75 L130 60 L154 75 L154 114 L106 114 Z" fill="rgba(255,255,255,0.15)"/>
          <rect x="112" y="86" width="11" height="28" rx="3" fill="rgba(255,255,255,0.5)"/>
          <rect x="128" y="74" width="11" height="40" rx="3" fill="rgba(255,255,255,0.75)"/>
          <circle cx="74" cy="30" r="5" fill="#f97316" opacity="0.7"/>
          <text x="158" y="56" fontSize="18" fill="#fbbf24" fontWeight="bold">+</text>
          <text x="148" y="76" fontSize="13" fill="rgba(255,255,255,0.6)" fontWeight="bold">+</text>
          <text x="162" y="90" fontSize="10" fill="#fbbf24" fontWeight="bold">+</text>
        </svg>
        <h2 style={s.leftTitle}>Employee Management</h2>
        <p style={s.leftSub}>Manage your team efficiently<br/>with a powerful admin panel</p>
      </div>

      {/* RIGHT */}
      <div style={s.right}>
        <form style={s.form} onSubmit={handleSubmit}>

          <h2 style={s.title}>Sign In</h2>
          <p style={s.subtitle}>Enter your credentials to continue</p>

          {/* API Error */}
          {apiError && (
            <div style={s.apiErr}>
              <FiAlertCircle size={14}/> {apiError}
            </div>
          )}

          {/* Username */}
          <div style={s.field}>
            <label style={s.label}>Username</label>
            <div style={{
              ...s.inputWrap,
              borderColor: errors.username ? '#e24b4a' : '#e2e8f0'
            }}>
              <FiUser size={15} color="#bbb"/>
              <input
                style={s.input}
                type="text"
                name="username"
                placeholder="Enter username"
                value={form.username}
                onChange={handleChange}
                autoComplete="off"
              />
            </div>
            {errors.username && <p style={s.errMsg}>{errors.username}</p>}
          </div>

          {/* Password */}
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <div style={{
              ...s.inputWrap,
              borderColor: errors.password ? '#e24b4a' : '#e2e8f0'
            }}>
              <FiLock size={15} color="#bbb"/>
              <input
                style={s.input}
                type={showPass ? 'text' : 'password'}
                name="password"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                autoComplete="off"
              />
              <span
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                onClick={() => setShowPass(!showPass)}
              >
                {showPass
                  ? <FiEyeOff size={15} color="#bbb"/>
                  : <FiEye size={15} color="#bbb"/>
                }
              </span>
            </div>
            {errors.password && <p style={s.errMsg}>{errors.password}</p>}
          </div>

          <button
            type="submit"
            style={{
              ...s.btn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>

        </form>
      </div>
    </div>
  );
}

const s = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    fontFamily: "'Segoe UI', sans-serif"
  },
  left: {
    flex: 1,
    background: 'linear-gradient(145deg, #4361ee, #3a0ca3)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
  },
  leftTitle: {
    color: '#fff',
    fontSize: '22px',
    fontWeight: '500',
    marginTop: '24px',
    textAlign: 'center'
  },
  leftSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '13px',
    marginTop: '10px',
    textAlign: 'center',
    lineHeight: '1.7'
  },
  right: {
    width: '440px',
    background: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 40px',
  },
  form: { width: '100%' },
  title: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginBottom: '6px'
  },
  subtitle: {
    fontSize: '13px',
    color: '#aaa',
    marginBottom: '32px'
  },
  apiErr: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#fcebeb',
    border: '1px solid #f09595',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '13px',
    color: '#a32d2d',
    marginBottom: '20px'
  },
  field: { marginBottom: '20px' },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '500',
    color: '#444',
    marginBottom: '8px'
  },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    padding: '11px 14px',
    background: '#fff',
    transition: 'border 0.2s'
  },
  input: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    fontSize: '14px',
    color: '#1a1a2e',
    outline: 'none'
  },
  errMsg: {
    fontSize: '11px',
    color: '#e24b4a',
    marginTop: '5px',
    paddingLeft: '2px'
  },
  btn: {
    width: '100%',
    padding: '13px',
    background: '#4361ee',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '500',
    marginTop: '8px',
    transition: 'opacity 0.2s'
  }
};

export default Login;