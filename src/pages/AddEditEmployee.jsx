import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createEmployee, updateEmployee } from '../redux/employeeSlice';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiDollarSign, FiCalendar, FiCopy, FiX } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';

function AddEditEmployee() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const employees = useSelector(state => state.employees.list);

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    department: '', designation: '', salary: '', joiningDate: '', status: 'ACTIVE'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState(null); // for modal

  useEffect(() => {
    if (id) {
      const emp = employees.find(e => e.id === parseInt(id));
      if (emp) setForm(emp);
    }
  }, [id, employees]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.firstName) newErrors.firstName = 'First name is required';
    if (!form.lastName) newErrors.lastName = 'Last name is required';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Valid email is required';
    if (!form.phone || form.phone.length < 10) newErrors.phone = 'Valid phone is required';
    if (!form.department) newErrors.department = 'Department is required';
    if (!form.designation) newErrors.designation = 'Designation is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validate()) return;
  setLoading(true);
  try {
    if (id) {
      await dispatch(updateEmployee({ id, employee: form }));
      toast.success('Employee updated!');
      navigate('/employees');
    } else {
      const result = await dispatch(createEmployee(form));

    

      if (result.payload?.generatedPassword) {
        setCredentials({
          username: result.payload.email,
          password: result.payload.generatedPassword
        });
      } else {
        toast.success('Employee added!');
        navigate('/employees');
      }
    }
  } catch (error) {
    toast.error('Something went wrong!');
  } finally {
    setLoading(false);
  }
};

  const fields = [
    { label: 'First Name', name: 'firstName', type: 'text', icon: <FiUser size={14} color="#bbb"/>, placeholder: 'Enter first name' },
    { label: 'Last Name', name: 'lastName', type: 'text', icon: <FiUser size={14} color="#bbb"/>, placeholder: 'Enter last name' },
    { label: 'Email', name: 'email', type: 'email', icon: <FiMail size={14} color="#bbb"/>, placeholder: 'Enter email' },
    { label: 'Phone', name: 'phone', type: 'text', icon: <FiPhone size={14} color="#bbb"/>, placeholder: 'Enter phone number' },
    { label: 'Department', name: 'department', type: 'text', icon: <FiBriefcase size={14} color="#bbb"/>, placeholder: 'e.g. Engineering' },
    { label: 'Designation', name: 'designation', type: 'text', icon: <FiBriefcase size={14} color="#bbb"/>, placeholder: 'e.g. Java Developer' },
    { label: 'Salary', name: 'salary', type: 'number', icon: <FiDollarSign size={14} color="#bbb"/>, placeholder: 'Enter salary' },
    { label: 'Joining Date', name: 'joiningDate', type: 'date', icon: <FiCalendar size={14} color="#bbb"/>, placeholder: '' },
  ];

  const copyToClipboard = (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        toast.success('Copied!');
      });
    } else {
      // fallback for non-secure context
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      textArea.remove();
      toast.success('Copied!');
    }
  } catch (err) {
    toast.error('Copy failed — please copy manually');
  }
};

  return (
    <div style={s.page}>
      <Sidebar/>
      <div style={s.content}>

        <div style={s.header}>
          <h1 style={s.title}>{id ? 'Edit Employee' : 'Add New Employee'}</h1>
          <p style={s.subtitle}>{id ? 'Update employee details' : 'Fill in details to add a new employee'}</p>
        </div>

        <div style={s.card}>
          <form onSubmit={handleSubmit}>
            <div style={s.grid}>
              {fields.map(field => (
                <div key={field.name} style={s.field}>
                  <label style={s.label}>{field.label}</label>
                  <div style={{
                    ...s.inputWrap,
                    borderColor: errors[field.name] ? '#e24b4a' : '#e2e8f0'
                  }}>
                    {field.icon}
                    <input
                      style={s.input}
                      type={field.type}
                      name={field.name}
                      placeholder={field.placeholder}
                      value={form[field.name] || ''}
                      onChange={handleChange}
                    />
                  </div>
                  {errors[field.name] && <p style={s.errMsg}>{errors[field.name]}</p>}
                </div>
              ))}

              <div style={s.field}>
                <label style={s.label}>Status</label>
                <div style={{ ...s.inputWrap, borderColor: '#e2e8f0' }}>
                  <select
                    style={{ ...s.input, cursor: 'pointer' }}
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={s.btnRow}>
              <button
                type="button"
                style={s.cancelBtn}
                onClick={() => navigate('/employees')}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ ...s.submitBtn, opacity: loading ? 0.7 : 1 }}
                disabled={loading}
              >
                {loading ? 'Saving...' : id ? 'Update Employee' : 'Add Employee'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Credentials Modal */}
      {credentials && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <div style={s.modalHeader}>
              <div style={s.modalIcon}>✅</div>
              <button style={s.closeBtn} onClick={() => { setCredentials(null); navigate('/employees'); }}>
                <FiX size={18}/>
              </button>
            </div>
            <h3 style={s.modalTitle}>Employee Added Successfully!</h3>
            <p style={s.modalSubtitle}>Share these login credentials with the employee</p>

            <div style={s.credBox}>
              <div style={s.credRow}>
                <div>
                  <div style={s.credLabel}>Username</div>
                  <div style={s.credValue}>{credentials.username}</div>
                </div>
                <button style={s.copyBtn} onClick={() => copyToClipboard(credentials.username)}>
                  <FiCopy size={13}/> Copy
                </button>
              </div>
            </div>

            <div style={s.credBox}>
              <div style={s.credRow}>
                <div>
                  <div style={s.credLabel}>Password</div>
                  <div style={s.credValue}>{credentials.password}</div>
                </div>
                <button style={s.copyBtn} onClick={() => copyToClipboard(credentials.password)}>
                  <FiCopy size={13}/> Copy
                </button>
              </div>
            </div>

            <p style={s.modalNote}>
              ⚠️ Save these credentials — password won't be shown again!
            </p>

            <button
              style={s.doneBtn}
              onClick={() => { setCredentials(null); navigate('/employees'); }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { display: 'flex', minHeight: '100vh', background: '#f0f2f5', fontFamily: "'Segoe UI', sans-serif" },
  content: { marginLeft: '210px', flex: 1, padding: '28px 24px' },
  header: { marginBottom: '20px' },
  title: { fontSize: '20px', fontWeight: '600', color: '#1a1a2e' },
  subtitle: { fontSize: '13px', color: '#aaa', marginTop: '3px' },
  card: { background: '#fff', borderRadius: '12px', border: '1px solid #e8ecf4', padding: '28px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: '500', color: '#444', marginBottom: '7px' },
  inputWrap: { display: 'flex', alignItems: 'center', gap: '10px', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px' },
  input: { flex: 1, border: 'none', background: 'transparent', fontSize: '13px', color: '#1a1a2e', outline: 'none' },
  errMsg: { fontSize: '11px', color: '#e24b4a', marginTop: '4px', paddingLeft: '2px' },
  btnRow: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' },
  cancelBtn: { padding: '10px 22px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#fff', fontSize: '13px', cursor: 'pointer', color: '#555' },
  submitBtn: { padding: '10px 24px', background: '#4361ee', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
  // Modal
  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal: { background: '#fff', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  modalIcon: { fontSize: '28px' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#aaa' },
  modalTitle: { fontSize: '18px', fontWeight: '600', color: '#1a1a2e', marginBottom: '6px' },
  modalSubtitle: { fontSize: '13px', color: '#aaa', marginBottom: '20px' },
  credBox: { background: '#f7f9fc', borderRadius: '10px', padding: '14px 16px', marginBottom: '12px' },
  credRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  credLabel: { fontSize: '11px', color: '#aaa', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  credValue: { fontSize: '14px', fontWeight: '500', color: '#1a1a2e' },
  copyBtn: { display: 'flex', alignItems: 'center', gap: '5px', background: '#e6f1fb', color: '#185fa5', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', cursor: 'pointer' },
  modalNote: { fontSize: '12px', color: '#e24b4a', margin: '16px 0', textAlign: 'center' },
  doneBtn: { width: '100%', padding: '12px', background: '#4361ee', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginTop: '4px' }
};

export default AddEditEmployee;