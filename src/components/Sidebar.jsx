import { NavLink, useNavigate } from 'react-router-dom';
import { FiUsers, FiUserPlus, FiLogOut } from 'react-icons/fi';

function Sidebar() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'Admin';
  const initials = username.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={s.sidebar}>
      <div style={s.logo}>
        <div style={s.logoIcon}>EMS</div>
        <div>
          <div style={s.logoTitle}>Employee MS</div>
          <div style={s.logoSub}>Admin Panel</div>
        </div>
      </div>

      <nav style={s.nav}>
        <NavLink to="/employees" style={({ isActive }) => ({
          ...s.navItem,
          ...(isActive ? s.navActive : {})
        })}>
          <FiUsers size={16}/> Employees
        </NavLink>

        <NavLink to="/employees/add" style={({ isActive }) => ({
          ...s.navItem,
          ...(isActive ? s.navActive : {})
        })}>
          <FiUserPlus size={16}/> Add Employee
        </NavLink>
      </nav>

      <div style={s.bottom}>
        <div style={s.userRow}>
          <div style={s.avatar}>{initials}</div>
          <div style={s.userName}>{username}</div>
          <FiLogOut
            size={16}
            style={s.logout}
            onClick={handleLogout}
            title="Logout"
          />
        </div>
      </div>
    </div>
  );
}

const s = {
  sidebar: {
    width: '210px',
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #4361ee, #3a0ca3)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0, left: 0,
    zIndex: 100
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '20px 18px 16px',
    borderBottom: '0.5px solid rgba(255,255,255,0.15)'
  },
  logoIcon: {
    width: '34px', height: '34px', borderRadius: '8px',
    background: 'rgba(255,255,255,0.2)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: '700'
  },
  logoTitle: { color: '#fff', fontSize: '14px', fontWeight: '500' },
  logoSub: { color: 'rgba(255,255,255,0.5)', fontSize: '11px', marginTop: '1px' },
  nav: { padding: '12px 0', flex: 1 },
  navItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '11px 18px', color: 'rgba(255,255,255,0.6)',
    fontSize: '13px', textDecoration: 'none',
    borderLeft: '2px solid transparent',
    transition: 'all 0.15s'
  },
  navActive: {
    color: '#fff',
    borderLeft: '2px solid #fff',
    background: 'rgba(255,255,255,0.15)'
  },
  bottom: {
    padding: '14px 18px',
    borderTop: '0.5px solid rgba(255,255,255,0.15)'
  },
  userRow: {
    display: 'flex', alignItems: 'center', gap: '8px'
  },
  avatar: {
    width: '30px', height: '30px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '500'
  },
  userName: { color: 'rgba(255,255,255,0.8)', fontSize: '12px', flex: 1 },
  logout: { color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }
};

export default Sidebar;