export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const ENDPOINTS = {
  HEALTH: '/health',

  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },

  PDFS: {
    LIST: '/pdfs',
    BY_SLUG: (slug) => `/pdfs/${encodeURIComponent(slug)}`,
  },

  ORDERS: {
    CREATE: '/orders',
    BY_ID: (orderId) => `/orders/${encodeURIComponent(orderId)}`,
    VERIFY: '/orders/verify',
  },

  STUDENT: {
    MY_COURSES: '/my-courses',
    DOWNLOAD: (pdfId) => `/downloads/${encodeURIComponent(pdfId)}`,
  },

  ADMIN: {
    STATS: '/admin/stats',
    COURSES: '/admin/courses',
    COURSE_BY_ID: (id) => `/admin/courses/${encodeURIComponent(id)}`,
  },
};
