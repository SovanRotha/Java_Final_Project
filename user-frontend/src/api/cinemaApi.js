import api from './client';

const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  register: (payload) => unwrap(api.post('/auth/register', payload)),
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  logout: () => api.post('/auth/logout').catch(() => {}),
  me: () => unwrap(api.get('/users/me')),
  updateMe: (payload) => unwrap(api.put('/users/me', payload)),
};

export const moviesApi = {
  list: (params) => unwrap(api.get('/movies', { params })),
  nowShowing: (search) => unwrap(api.get('/movies/now-showing', { params: search ? { search } : {} })),
  upcoming: (search) => unwrap(api.get('/movies/upcoming', { params: search ? { search } : {} })),
  getById: (id) => unwrap(api.get(`/movies/${id}`)),
};

export const cinemasApi = {
  list: () => unwrap(api.get('/cinemas')),
  getById: (id) => unwrap(api.get(`/cinemas/${id}`)),
};

export const showtimesApi = {
  list: (params) => unwrap(api.get('/showtimes', { params })),
  byMovie: (movieId) => unwrap(api.get(`/showtimes/movie/${movieId}`)),
  getById: (id) => unwrap(api.get(`/showtimes/${id}`)),
  seats: (showtimeId) => unwrap(api.get(`/showtimes/${showtimeId}/seats`)),
};

export const snacksApi = {
  list: () => unwrap(api.get('/snacks')),
};

export const bookingsApi = {
  create: (payload) => unwrap(api.post('/bookings', payload)),
  myBookings: () => unwrap(api.get('/bookings/my-bookings')),
  getById: (id) => unwrap(api.get(`/bookings/${id}`)),
  cancel: (id) => unwrap(api.patch(`/bookings/${id}/cancel`)),
};

export const paymentsApi = {
  pay: (payload) => unwrap(api.post('/payments', payload)),
  getById: (id) => unwrap(api.get(`/payments/${id}`)),
};
