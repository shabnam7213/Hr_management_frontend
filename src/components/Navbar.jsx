import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <h2 style={styles.logo}>Employee Management</h2>
      <div style={styles.right}>
        <Link to="/employees/add" style={styles.addBtn}>+ Add Employee</Link>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', padding: '14px 30px',
    backgroundColor: '#1a73e8', color: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
  },
  logo: { fontSize: '20px', fontWeight: '600' },
  right: { display: 'flex', gap: '12px', alignItems: 'center' },
  addBtn: {
    backgroundColor: 'white', color: '#1a73e8',
    padding: '8px 18px', borderRadius: '6px',
    textDecoration: 'none', fontWeight: '600', fontSize: '14px'
  },
  logoutBtn: {
    backgroundColor: 'transparent', color: 'white',
    padding: '8px 18px', borderRadius: '6px',
    border: '1px solid white', cursor: 'pointer',
    fontWeight: '600', fontSize: '14px'
  }
};

export default Navbar;