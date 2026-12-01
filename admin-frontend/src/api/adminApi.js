import api from './client';

const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  logout: () => api.post('/auth/logout').catch(() => {}),
};

export const dashboardApi = {
  summary: () => unwrap(api.get('/admin/dashboard')),
};

export const moviesApi = {
  list: () => unwrap(api.get('/movies')),
  create: (payload) => unwrap(api.post('/movies', payload)),
  update: (id, payload) => unwrap(api.put(`/movies/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/movies/${id}`)),
};

export const cinemasApi = {
  list: () => unwrap(api.get('/cinemas')),
  create: (payload) => unwrap(api.post('/cinemas', payload)),
  remove: (id) => unwrap(api.delete(`/cinemas/${id}`)),
};

export const hallsApi = {
  list: (cinemaId) => unwrap(api.get('/halls', { params: cinemaId ? { cinemaId } : {} })),
  create: (payload) => unwrap(api.post('/halls', payload)),
  remove: (id) => unwrap(api.delete(`/halls/${id}`)),
};

export const showtimesApi = {
  list: () => unwrap(api.get('/showtimes')),
  create: (payload) => unwrap(api.post('/showtimes', payload)),
  update: (id, payload) => unwrap(api.put(`/showtimes/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/showtimes/${id}`)),
};

export const bookingsApi = {
  list: () => unwrap(api.get('/admin/bookings')),
  cancel: (id) => unwrap(api.patch(`/admin/bookings/${id}/cancel`)),
};

export const customersApi = {
  list: () => unwrap(api.get('/admin/customers')),
};
