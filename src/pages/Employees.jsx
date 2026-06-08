import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployees, deleteEmployee } from '../redux/employeeSlice';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiSearch, FiFilter, FiDownload, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';

const DEPT_COLORS = {
  Engineering: { bg: '#e6f1fb', color: '#185fa5' },
  Design: { bg: '#eaf3de', color: '#3b6d11' },
  HR: { bg: '#faeeda', color: '#854f0b' },
  Marketing: { bg: '#eeedfe', color: '#534ab7' },
  Finance: { bg: '#fcebeb', color: '#a32d2d' },
  default: { bg: '#f0f0f0', color: '#555' }
};

function getInitials(first, last) {
  return `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase();
}

function getAvatarColor(name) {
  const colors = [
    { bg: '#e6f1fb', color: '#185fa5' },
    { bg: '#eaf3de', color: '#3b6d11' },
    { bg: '#faeeda', color: '#854f0b' },
    { bg: '#eeedfe', color: '#534ab7' },
    { bg: '#fcebeb', color: '#a32d2d' },
  ];
  const index = (name?.charCodeAt(0) || 0) % colors.length;
  return colors[index];
}

const PAGE_SIZE = 8;

function Employees() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, loading } = useSelector(state => state.employees);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => { dispatch(fetchEmployees()); }, [dispatch]);

  // reset page on filter change
  useEffect(() => { setCurrentPage(1); }, [search, deptFilter, statusFilter]);

  const handleDelete = (id) => {
    if (window.confirm('Delete this employee?')) {
      dispatch(deleteEmployee(id));
      toast.success('Employee deleted!');
    }
  };

  const departments = ['All', ...new Set(list.map(e => e.department).filter(Boolean))];

  const filtered = list.filter(emp => {
    const matchSearch = `${emp.firstName} ${emp.lastName} ${emp.email}`
      .toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'All' || emp.department === deptFilter;
    const matchStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Export to CSV
  const exportCSV = () => {
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Department', 'Designation', 'Salary', 'Joining Date', 'Status'];
    const rows = filtered.map(emp => [
      emp.id,
      emp.firstName,
      emp.lastName,
      emp.email,
      emp.phone || '',
      emp.department || '',
      emp.designation || '',
      emp.salary || '',
      emp.joiningDate || '',
      emp.status
    ]);
    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${val}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `employees_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  return (
    <div style={s.page}>
      <Sidebar/>
      <div style={s.content}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Employees</h1>
            <p style={s.subtitle}>{list.length} total · {filtered.length} showing</p>
          </div>
          <div style={s.headerBtns}>
            <button style={s.exportBtn} onClick={exportCSV}>
              <FiDownload size={13}/> Export CSV
            </button>
            <button style={s.addBtn} onClick={() => navigate('/employees/add')}>
              + Add Employee
            </button>
          </div>
        </div>

        {/* Filters */}
        <div style={s.filterRow}>
          <div style={s.searchBox}>
            <FiSearch size={14} color="#aaa"/>
            <input
              style={s.searchInput}
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <span style={s.clearSearch} onClick={() => setSearch('')}>✕</span>
            )}
          </div>
          <div style={s.filterBox}>
            <FiFilter size={13} color="#aaa"/>
            <select style={s.select} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
              {departments.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div style={s.filterBox}>
            <select style={s.select} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option>All</option>
              <option>ACTIVE</option>
              <option>INACTIVE</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div style={s.tableWrap}>
          {loading ? (
            <div style={s.loading}>Loading...</div>
          ) : (
            <>
              <table style={s.table}>
                <thead>
                  <tr>
                    {['Employee', 'Phone', 'Department', 'Designation', 'Status', 'Actions'].map(h => (
                      <th key={h} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={s.empty}>
                        <div style={s.emptyInner}>
                          <div style={s.emptyIcon}>👥</div>
                          <div>No employees found</div>
                          <div style={s.emptySub}>Try adjusting your search or filters</div>
                        </div>
                      </td>
                    </tr>
                  ) : paginated.map(emp => {
                    const avatarColor = getAvatarColor(emp.firstName);
                    const deptColor = DEPT_COLORS[emp.department] || DEPT_COLORS.default;
                    return (
                      <tr key={emp.id} style={s.tr}
                        onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={s.td}>
                          <div style={s.empCell}>
                            <div style={{ ...s.avatar, background: avatarColor.bg, color: avatarColor.color }}>
                              {getInitials(emp.firstName, emp.lastName)}
                            </div>
                            <div>
                              <div style={s.empName}>
                                {emp.firstName} {emp.lastName}
                              </div>
                              <div style={s.empEmail}>{emp.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={s.td}><span style={s.phone}>{emp.phone || '—'}</span></td>
                        <td style={s.td}>
                          <span style={{ ...s.deptTag, background: deptColor.bg, color: deptColor.color }}>
                            {emp.department || '—'}
                          </span>
                        </td>
                        <td style={s.td}><span style={s.designation}>{emp.designation || '—'}</span></td>
                        <td style={s.td}>
                          <span style={{
                            ...s.badge,
                            background: emp.status === 'ACTIVE' ? '#eaf3de' : '#fcebeb',
                            color: emp.status === 'ACTIVE' ? '#3b6d11' : '#a32d2d'
                          }}>
                            ● {emp.status}
                          </span>
                        </td>
                        <td style={s.td}>
                          <div style={s.actions}>
                            <button style={s.editBtn} onClick={() => navigate(`/employees/edit/${emp.id}`)}>
                              <FiEdit2 size={12}/> Edit
                            </button>
                            <button style={s.delBtn} onClick={() => handleDelete(emp.id)}>
                              <FiTrash2 size={12}/> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={s.pagination}>
                  <span style={s.pageInfo}>
                    Showing {((currentPage - 1) * PAGE_SIZE) + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
                  </span>
                  <div style={s.pageButtons}>
                    <button
                      style={{ ...s.pageBtn, opacity: currentPage === 1 ? 0.4 : 1 }}
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => p - 1)}
                    >
                      <FiChevronLeft size={14}/>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        style={{
                          ...s.pageBtn,
                          background: currentPage === page ? '#4361ee' : '#fff',
                          color: currentPage === page ? '#fff' : '#555',
                          borderColor: currentPage === page ? '#4361ee' : '#e2e8f0'
                        }}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      style={{ ...s.pageBtn, opacity: currentPage === totalPages ? 0.4 : 1 }}
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => p + 1)}
                    >
                      <FiChevronRight size={14}/>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Segoe UI', sans-serif" },
  content: { marginLeft: '210px', flex: 1, padding: '28px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' },
  title: { fontSize: '20px', fontWeight: '600', color: '#1a1a2e' },
  subtitle: { fontSize: '13px', color: '#aaa', marginTop: '3px' },
  headerBtns: { display: 'flex', gap: '10px' },
  exportBtn: { display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', color: '#555', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
  addBtn: { background: '#4361ee', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
  filterRow: { display: 'flex', gap: '10px', marginBottom: '16px' },
  searchBox: { flex: 1, display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', border: '1px solid #e8ecf4', borderRadius: '10px', padding: '9px 14px' },
  searchInput: { flex: 1, border: 'none', outline: 'none', fontSize: '13px', color: '#333', background: 'transparent' },
  clearSearch: { cursor: 'pointer', color: '#aaa', fontSize: '12px' },
  filterBox: { display: 'flex', alignItems: 'center', gap: '6px', background: '#fff', border: '1px solid #e8ecf4', borderRadius: '10px', padding: '9px 14px' },
  select: { border: 'none', outline: 'none', fontSize: '13px', color: '#555', background: 'transparent', cursor: 'pointer' },
  tableWrap: { background: '#fff', borderRadius: '12px', border: '1px solid #e8ecf4', overflow: 'hidden' },
  loading: { padding: '40px', textAlign: 'center', color: '#aaa' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '11px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '600', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' },
  tr: { borderBottom: '1px solid #f7f7f7', transition: 'background 0.1s' },
  td: { padding: '13px 16px' },
  empCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600', flexShrink: 0 },
  empName: { fontSize: '13px', fontWeight: '500', color: '#1a1a2e' },
  empEmail: { fontSize: '11px', color: '#aaa', marginTop: '1px' },
  phone: { fontSize: '12px', color: '#888' },
  designation: { fontSize: '12px', color: '#666' },
  deptTag: { fontSize: '11px', fontWeight: '500', padding: '3px 10px', borderRadius: '20px' },
  badge: { fontSize: '11px', fontWeight: '500', padding: '3px 10px', borderRadius: '20px' },
  actions: { display: 'flex', gap: '6px' },
  editBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: '#e6f1fb', color: '#185fa5', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '11px', cursor: 'pointer', fontWeight: '500' },
  delBtn: { display: 'flex', alignItems: 'center', gap: '4px', background: '#fcebeb', color: '#a32d2d', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '11px', cursor: 'pointer', fontWeight: '500' },
  empty: { textAlign: 'center', padding: '50px' },
  emptyInner: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' },
  emptyIcon: { fontSize: '32px', marginBottom: '6px' },
  emptySub: { fontSize: '12px', color: '#bbb' },
  pagination: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderTop: '1px solid #f0f0f0' },
  pageInfo: { fontSize: '12px', color: '#aaa' },
  pageButtons: { display: 'flex', gap: '6px' },
  pageBtn: { width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', borderRadius: '6px', background: '#fff', color: '#555', cursor: 'pointer', fontSize: '12px', fontWeight: '500' },
};

export default Employees;