const REF_STORAGE_KEY = 'notesforge_ref_code';

export const normalizeRefCode = (code = '') =>
  String(code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 24);

export const getStoredReferralCode = () => {
  try {
    return normalizeRefCode(localStorage.getItem(REF_STORAGE_KEY) || '');
  } catch {
    return '';
  }
};

export const setStoredReferralCode = (code) => {
  try {
    const clean = normalizeRefCode(code);
    if (clean) {
      localStorage.setItem(REF_STORAGE_KEY, clean);
    } else {
      localStorage.removeItem(REF_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
};

export const clearStoredReferralCode = () => {
  try {
    localStorage.removeItem(REF_STORAGE_KEY);
  } catch {
    // Ignore
  }
};

export const captureReferralFromSearch = (search = '') => {
  const params = new URLSearchParams(search);
  const raw = params.get('ref') || params.get('referral');
  if (!raw) return '';
  const clean = normalizeRefCode(raw);
  if (clean.length >= 3) {
    setStoredReferralCode(clean);
    return clean;
  }
  return '';
};
