import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { apiError } from '../lib/api';

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/auth/login', { email: email.trim(), password });
    if (!data.token || !data.user) return rejectWithValue('The server returned an invalid sign-in response.');
    return { token: data.token, username: data.user.username, email: data.user.email };
  } catch (error) { return rejectWithValue(apiError(error)); }
});
export const signup = createAsyncThunk('auth/signup', async ({ username, email, password }, { rejectWithValue }) => {
  try { const { data } = await api.post('/api/auth/register', { username, email, password }); return data; }
  catch (error) { return rejectWithValue(apiError(error)); }
});
const initialState = { token: null, username: null, email: null, error: null, loading: false };
const authSlice = createSlice({
  name: 'auth', initialState,
  reducers: {
    logout() {
      ['token', 'username', 'email'].forEach(key => localStorage.removeItem(key));
      return initialState;
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: builder => builder
    .addCase(login.pending, state => { state.loading = true; state.error = null; })
    .addCase(login.fulfilled, (state, { payload }) => {
      Object.assign(state, payload, { loading: false, error: null });
      ['token', 'email', 'username'].forEach(key => localStorage.setItem(key, payload[key] || ''));
    })
    .addCase(login.rejected, (state, action) => { state.loading = false; state.error = action.payload || 'Unable to sign in.'; })
    .addCase(signup.pending, state => { state.loading = true; state.error = null; })
    .addCase(signup.fulfilled, state => { state.loading = false; })
    .addCase(signup.rejected, (state, action) => { state.loading = false; state.error = action.payload || 'Unable to create an account.'; }),
});
export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
