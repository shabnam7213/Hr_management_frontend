import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { FiLogOut, FiLock, FiEye, FiEyeOff, FiMail, FiPhone, FiCalendar, FiBriefcase, FiUser } from 'react-icons/fi';
import { toast } from 'react-toastify';

function MyProfile() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passErrors, setPassErrors] = useState({});
  const [passLoading, setPassLoading] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'ADMIN') navigate('/employees');
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
const response = await API.get('/employees/profile');     
   setEmployee(response.data);
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm({ ...passwordForm, [name]: value });
    if (passErrors[name]) setPassErrors({ ...passErrors, [name]: '' });
  };

  const validatePassword = () => {
    const errors = {};
    if (!passwordForm.currentPassword) errors.currentPassword = 'Required';
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6)
      errors.newPassword = 'Min 6 characters';
    if (passwordForm.newPassword !== passwordForm.confirmPassword)
      errors.confirmPassword = 'Passwords do not match';
    setPassErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;
    setPassLoading(true);
    try {
      await API.put('/employees/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed successfully!');
      setShowPasswordForm(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error('Current password is incorrect!');
    } finally {
      setPassLoading(false);
    }
  };

  const getInitials = (first, last) =>
    `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase();

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  if (loading) return (
    <div style={s.loadingPage}>
      <div style={s.spinner}></div>
    </div>
  );

  const fullName = employee
    ? `${capitalize(employee.firstName)} ${capitalize(employee.lastName)}`
    : capitalize(username);

  return (
    <div style={s.page}>

      {/* Topbar */}
      <div style={s.topbar}>
        <div style={s.topbarLeft}>
          <div style={s.logo}>EMS</div>
          <span style={s.topbarTitle}>Employee Portal</span>
        </div>
        <div style={s.topbarRight}>
          <div style={s.topbarUser}>
            <div style={s.topbarAvatar}>
              {getInitials(employee?.firstName, employee?.lastName)}
            </div>
            <span style={s.topbarName}>{fullName}</span>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout}>
            <FiLogOut size={13}/> Logout
          </button>
        </div>
      </div>

      {/* Cover */}
      <div style={s.cover}>
        <div style={s.coverPattern}></div>
      </div>

      {/* Content */}
      <div style={s.content}>

        {/* Profile Bar */}
        <div style={s.profileBar}>
          <div style={s.avatarWrap}>
            <div style={s.avatar}>
              {getInitials(employee?.firstName, employee?.lastName)}
            </div>
            <div style={{
              ...s.statusDot,
              background: employee?.status === 'ACTIVE' ? '#3b6d11' : '#a32d2d'
            }}></div>
          </div>
          <div style={s.profileInfo}>
            <div style={s.profileName}>{fullName}</div>
            <div style={s.profileRole}>
              {capitalize(employee?.designation)} · {capitalize(employee?.department)}
            </div>
            <div style={s.profileMeta}>
              <div style={s.metaItem}><FiMail size={11}/> {employee?.email}</div>
              <div style={s.metaItem}><FiPhone size={11}/> {employee?.phone}</div>
              <div style={s.metaItem}><FiCalendar size={11}/> Joined {formatDate(employee?.joiningDate)}</div>
            </div>
          </div>
          <span style={{
            ...s.badge,
            background: employee?.status === 'ACTIVE' ? '#eaf3de' : '#fcebeb',
            color: employee?.status === 'ACTIVE' ? '#3b6d11' : '#a32d2d'
          }}>
            ● {employee?.status}
          </span>
        </div>

        {/* Stat Cards */}
        <div style={s.statsGrid}>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#e6f1fb' }}>
              <FiBriefcase size={18} color="#185fa5"/>
            </div>
            <div>
              <div style={s.statValue}>{capitalize(employee?.department) || '—'}</div>
              <div style={s.statLabel}>Department</div>
            </div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#eaf3de' }}>
              <FiUser size={18} color="#3b6d11"/>
            </div>
            <div>
              <div style={s.statValue}>{capitalize(employee?.designation) || '—'}</div>
              <div style={s.statLabel}>Designation</div>
            </div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#faeeda' }}>
              <span style={{ fontSize: '16px', color: '#854f0b' }}>₹</span>
            </div>
            <div>
              <div style={s.statValue}>
                {employee?.salary
                  ? `₹${Number(employee.salary).toLocaleString('en-IN')}`
                  : '—'}
              </div>
              <div style={s.statLabel}>Monthly Salary</div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div style={s.detailsGrid}>

          {/* Personal Info */}
          <div style={s.card}>
            <div style={s.cardTitle}>Personal Information</div>
            {[
              { icon: <FiMail size={14} color="#4361ee"/>, label: 'Email Address', value: employee?.email },
              { icon: <FiPhone size={14} color="#4361ee"/>, label: 'Phone Number', value: employee?.phone },
              { icon: <FiCalendar size={14} color="#4361ee"/>, label: 'Joining Date', value: formatDate(employee?.joiningDate) },
              { icon: <FiBriefcase size={14} color="#4361ee"/>, label: 'Employee Status', value: (
                <span style={{
                  ...s.badge,
                  background: employee?.status === 'ACTIVE' ? '#eaf3de' : '#fcebeb',
                  color: employee?.status === 'ACTIVE' ? '#3b6d11' : '#a32d2d'
                }}>
                  {employee?.status}
                </span>
              )}
            ].map((item, i) => (
              <div key={i} style={s.infoRow}>
                <div style={s.infoIcon}>{item.icon}</div>
                <div>
                  <div style={s.infoLabel}>{item.label}</div>
                  <div style={s.infoValue}>{item.value || '—'}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Employee ID */}
            <div style={s.card}>
              <div style={s.cardTitle}>Employee ID</div>
              <div style={s.empId}>EMP-{String(employee?.id || '001').padStart(3, '0')}</div>
              <div style={s.empIdSub}>Since {formatDate(employee?.joiningDate)}</div>
            </div>

            {/* Security */}
            <div style={s.card}>
              <div style={s.cardTitle}>Security</div>
              <div style={s.secRow}>
                <div style={s.secInfo}>
                  <div style={s.secIcon}><FiLock size={15} color="#4361ee"/></div>
                  <div>
                    <div style={s.secTitle}>Password</div>
                    <div style={s.secSub}>Keep your account secure</div>
                  </div>
                </div>
                <button
                  style={s.changePassBtn}
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                  {showPasswordForm ? 'Cancel' : 'Change'}
                </button>
              </div>

              {/* Password Form */}
              {showPasswordForm && (
                <form onSubmit={handlePasswordSubmit} style={s.passForm}>
                  {[
                    { label: 'Current Password', name: 'currentPassword', show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
                    { label: 'New Password', name: 'newPassword', show: showNew, toggle: () => setShowNew(!showNew) },
                    { label: 'Confirm Password', name: 'confirmPassword', show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
                  ].map(field => (
                    <div key={field.name} style={s.passField}>
                      <label style={s.passLabel}>{field.label}</label>
                      <div style={{
                        ...s.inputWrap,
                        borderColor: passErrors[field.name] ? '#e24b4a' : '#e2e8f0'
                      }}>
                        <FiLock size={13} color="#bbb"/>
                        <input
                          style={s.input}
                          type={field.show ? 'text' : 'password'}
                          name={field.name}
                          value={passwordForm[field.name]}
                          onChange={handlePasswordChange}
                          placeholder={field.label}
                        />
                        <span style={{ cursor: 'pointer', display: 'flex' }} onClick={field.toggle}>
                          {field.show
                            ? <FiEyeOff size={13} color="#bbb"/>
                            : <FiEye size={13} color="#bbb"/>}
                        </span>
                      </div>
                      {passErrors[field.name] && <p style={s.errMsg}>{passErrors[field.name]}</p>}
                    </div>
                  ))}
                  <button
                    type="submit"
                    style={{ ...s.submitBtn, opacity: passLoading ? 0.7 : 1 }}
                    disabled={passLoading}
                  >
                    {passLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Segoe UI', sans-serif" },
  loadingPage: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  spinner: { width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTop: '3px solid #4361ee', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  topbar: { background: '#16213e', padding: '0 28px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 },
  topbarLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  logo: { background: '#4361ee', color: '#fff', fontWeight: '700', fontSize: '13px', padding: '5px 10px', borderRadius: '6px' },
  topbarTitle: { color: 'rgba(255,255,255,0.4)', fontSize: '13px' },
  topbarRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  topbarUser: { display: 'flex', alignItems: 'center', gap: '8px' },
  topbarAvatar: { width: '28px', height: '28px', borderRadius: '50%', background: '#4361ee', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '600' },
  topbarName: { color: 'rgba(255,255,255,0.6)', fontSize: '12px' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.6)', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' },
  cover: { height: '150px', background: 'linear-gradient(135deg, #4361ee, #3a0ca3)', position: 'relative', overflow: 'hidden' },
  coverPattern: { position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' },
  content: { maxWidth: '1000px', margin: '0 auto', width: '100%', padding: '0 28px 40px' },
  profileBar: { display: 'flex', alignItems: 'flex-end', gap: '18px', marginTop: '-40px', marginBottom: '20px' },
  avatarWrap: { position: 'relative', flexShrink: 0 },
  avatar: { width: '80px', height: '80px', borderRadius: '50%', background: '#4361ee', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '600', border: '3px solid #fff', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },
  statusDot: { position: 'absolute', bottom: '4px', right: '4px', width: '14px', height: '14px', borderRadius: '50%', border: '2px solid #fff' },
  profileInfo: { flex: 1, paddingBottom: '6px' },
  profileName: { fontSize: '20px', fontWeight: '600', color: '#1a1a2e' },
  profileRole: { fontSize: '13px', color: '#888', marginTop: '2px' },
  profileMeta: { display: 'flex', gap: '14px', marginTop: '6px', flexWrap: 'wrap' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#aaa' },
  badge: { fontSize: '11px', fontWeight: '500', padding: '4px 12px', borderRadius: '20px', whiteSpace: 'nowrap' },
  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' },
  statCard: { background: '#fff', borderRadius: '10px', padding: '16px', border: '1px solid #e8ecf4', display: 'flex', alignItems: 'center', gap: '14px' },
  statIcon: { width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: '15px', fontWeight: '600', color: '#1a1a2e' },
  statLabel: { fontSize: '11px', color: '#aaa', marginTop: '2px' },
  detailsGrid: { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '14px' },
  card: { background: '#fff', borderRadius: '10px', padding: '18px', border: '1px solid #e8ecf4' },
  cardTitle: { fontSize: '12px', fontWeight: '600', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '14px' },
  infoRow: { display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 0', borderBottom: '1px solid #f7f7f7' },
  infoIcon: { width: '30px', height: '30px', borderRadius: '8px', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  infoLabel: { fontSize: '10px', color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.5px' },
  infoValue: { fontSize: '13px', color: '#1a1a2e', fontWeight: '500', marginTop: '2px' },
  empId: { fontSize: '26px', fontWeight: '700', color: '#4361ee', letterSpacing: '2px', marginBottom: '4px' },
  empIdSub: { fontSize: '11px', color: '#aaa' },
  secRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  secInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  secIcon: { width: '36px', height: '36px', background: '#f0f4ff', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  secTitle: { fontSize: '13px', fontWeight: '500', color: '#1a1a2e' },
  secSub: { fontSize: '11px', color: '#aaa', marginTop: '1px' },
  changePassBtn: { background: '#f0f4ff', color: '#4361ee', border: 'none', borderRadius: '7px', padding: '7px 14px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' },
  passForm: { marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' },
  passField: { display: 'flex', flexDirection: 'column' },
  passLabel: { fontSize: '11px', fontWeight: '500', color: '#555', marginBottom: '5px' },
  inputWrap: { display: 'flex', alignItems: 'center', gap: '8px', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '9px 12px' },
  input: { flex: 1, border: 'none', background: 'transparent', fontSize: '13px', color: '#1a1a2e', outline: 'none' },
  errMsg: { fontSize: '11px', color: '#e24b4a', marginTop: '3px' },
  submitBtn: { padding: '10px', background: '#4361ee', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', marginTop: '4px' }
};

export default MyProfile;