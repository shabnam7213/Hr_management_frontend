import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../api/axios';

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async () => {
  const response = await API.get('/employees');
  return response.data;
});

export const createEmployee = createAsyncThunk('employees/create', async (employee) => {
  const response = await API.post('/employees', employee);
  return response.data;
});

export const updateEmployee = createAsyncThunk('employees/update', async ({ id, employee }) => {
  const response = await API.put(`/employees/${id}`, employee);
  return response.data;
});

export const deleteEmployee = createAsyncThunk('employees/delete', async (id) => {
  await API.delete(`/employees/${id}`);
  return id;
});

const employeeSlice = createSlice({
  name: 'employees',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => { state.loading = true; })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.list.findIndex(e => e.id === action.payload.id);
        if (index !== -1) state.list[index] = action.payload;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.list = state.list.filter(e => e.id !== action.payload);
      });
  }
});

export default employeeSlice.reducer;