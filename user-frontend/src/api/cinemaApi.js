import api from './client';

const unwrap = (promise) => promise.then((res) => res.data.data);

export const authApi = {
  register: (payload) => unwrap(api.post('/auth/register', payload)),
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  logout: () => api.post('/auth/logout').catch(() => {}),
};

export const moviesApi = {
  list: (params) => unwrap(api.get('/movies', { params })),
  getById: (id) => unwrap(api.get(`/movies/${id}`)),
};

export const cinemasApi = {
  list: () => unwrap(api.get('/cinemas')),
};

export const showtimesApi = {
  byMovie: (movieId) => unwrap(api.get(`/showtimes/movie/${movieId}`)),
  seats: (showtimeId) => unwrap(api.get(`/showtimes/${showtimeId}/seats`)),
};

export const bookingsApi = {
  create: (payload) => unwrap(api.post('/bookings', payload)),
  myBookings: () => unwrap(api.get('/bookings/my-bookings')),
  getById: (id) => unwrap(api.get(`/bookings/${id}`)),
  cancel: (id) => unwrap(api.patch(`/bookings/${id}/cancel`)),
};
