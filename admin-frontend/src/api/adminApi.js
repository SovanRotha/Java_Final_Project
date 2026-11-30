import api from './client';

const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  logout: () => api.post('/auth/logout').catch(() => {}),
  me: () => unwrap(api.get('/users/me')),
  updateMe: (payload) => unwrap(api.put('/users/me', payload)),
};

export const dashboardApi = {
  summary: () => unwrap(api.get('/admin/dashboard')),
  revenue: () => unwrap(api.get('/admin/dashboard/revenue')),
  bookings: () => unwrap(api.get('/admin/dashboard/bookings')),
  logs: () => unwrap(api.get('/admin/logs')),
};

export const moviesApi = {
  list: (params) => unwrap(api.get('/admin/movies', { params })),
  create: (payload) => unwrap(api.post('/admin/movies', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/movies/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/movies/${id}`)),
};

export const cinemasApi = {
  list: () => unwrap(api.get('/admin/cinemas')),
  create: (payload) => unwrap(api.post('/admin/cinemas', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/cinemas/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/cinemas/${id}`)),
};

export const hallsApi = {
  list: (cinemaId) => unwrap(api.get('/admin/halls', { params: cinemaId ? { cinemaId } : {} })),
  create: (payload) => unwrap(api.post('/admin/halls', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/halls/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/halls/${id}`)),
};

export const seatsApi = {
  byHall: (hallId) => unwrap(api.get(`/admin/seats/hall/${hallId}`)),
  create: (payload) => unwrap(api.post('/admin/seats', payload)),
  generate: (payload) => unwrap(api.post('/admin/seats/generate', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/seats/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/seats/${id}`)),
};

export const showtimesApi = {
  list: (params) => unwrap(api.get('/admin/showtimes', { params })),
  create: (payload) => unwrap(api.post('/admin/showtimes', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/showtimes/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/showtimes/${id}`)),
};

export const snacksApi = {
  list: () => unwrap(api.get('/admin/snacks')),
  create: (payload) => unwrap(api.post('/admin/snacks', payload)),
  update: (id, payload) => unwrap(api.put(`/admin/snacks/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/admin/snacks/${id}`)),
};

export const usersApi = {
  list: () => unwrap(api.get('/admin/users')),
  updateStatus: (id, status) => unwrap(api.patch(`/admin/users/${id}/status`, { status })),
};

export const bookingsApi = {
  list: () => unwrap(api.get('/admin/bookings')),
  updateStatus: (id, status) => unwrap(api.patch(`/admin/bookings/${id}/status`, { status })),
};

export const paymentsApi = {
  list: () => unwrap(api.get('/admin/payments')),
  updateStatus: (id, payload) => unwrap(api.patch(`/admin/payments/${id}/status`, payload)),
};
