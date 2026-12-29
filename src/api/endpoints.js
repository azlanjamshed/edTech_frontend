export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const ENDPOINTS = {
  HEALTH: '/health',

  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    GOOGLE: '/auth/google',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },

  PDFS: {
    LIST: '/pdfs',
    BY_SLUG: (slug) => `/pdfs/${encodeURIComponent(slug)}`,
    PREVIEW: (slug) => `/pdfs/${encodeURIComponent(slug)}/preview`,
  },

  ORDERS: {
    CREATE: '/orders',
    BY_ID: (orderId) => `/orders/${encodeURIComponent(orderId)}`,
    VERIFY: '/orders/verify',
  },

  STUDENT: {
    MY_COURSES: '/my-courses',
    STREAM: (pdfId, doc = 'questions') =>
      doc === 'solutions'
        ? `/downloads/${encodeURIComponent(pdfId)}/stream?doc=solutions`
        : `/downloads/${encodeURIComponent(pdfId)}/stream`,
    DOWNLOAD: (pdfId, doc = 'questions') =>
      doc === 'solutions'
        ? `/downloads/${encodeURIComponent(pdfId)}?doc=solutions`
        : `/downloads/${encodeURIComponent(pdfId)}`,
  },

  REFERRALS: {
    VALIDATE: (code) => `/referrals/validate/${encodeURIComponent(code)}`,
    ME: '/referrals/me',
    APPLY: '/referrals/apply',
  },

  ADMIN: {
    STATS: '/admin/stats',
    COURSES: '/admin/courses',
    COURSE_BY_ID: (id) => `/admin/courses/${encodeURIComponent(id)}`,
    PRESIGN_UPLOAD: '/admin/uploads/presign',
  },
};
