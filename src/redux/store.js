import { configureStore } from '@reduxjs/toolkit';
import employeeReducer from './employeeslice';

const store = configureStore({
  reducer: {
    employees: employeeReducer,
  },
});

export default store;