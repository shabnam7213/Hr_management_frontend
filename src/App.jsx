import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store';
import Employees from './pages/Employees';
import AddEditEmployee from './pages/AddEditEmployee';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import MyProfile from './pages/MyProfile';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <ToastContainer position="top-right" autoClose={2000}/>
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/" element={<Navigate to="/employees"/>}/>
          <Route path="/employees" element={
            <ProtectedRoute><Employees/></ProtectedRoute>
          }/>
          <Route path="/employees/add" element={
            <ProtectedRoute><AddEditEmployee/></ProtectedRoute>
          }/>
          <Route path="/employees/edit/:id" element={
            <ProtectedRoute><AddEditEmployee/></ProtectedRoute>
          }/>

          <Route path="/my-profile" element={
  <ProtectedRoute><MyProfile/></ProtectedRoute>
}/>
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;