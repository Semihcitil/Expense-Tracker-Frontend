import axios from 'axios';

const api = axios.create({
  // Artik bilgisayarina degil, Render'daki canli sunucuna bağlaniyoruz:
  baseURL: 'https://expense-tracker-yyov.onrender.com/api', 
  headers: { 'Content-Type': 'application/json' },
});

// ... kodun geri kalanı aynı kalacak

// Her istekte token'ı otomatik ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 gelirse logout yap
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;