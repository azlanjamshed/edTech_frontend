const progressKey = (id) => `notesforge_reader_progress_${id}`;

export const readSavedProgress = (id) => {
  if (!id) return null;
  try {
    const raw = localStorage.getItem(progressKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Number.isFinite(parsed.page) && Number.isFinite(parsed.numPages)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

export const saveProgress = (id, page, numPages) => {
  if (!id || !page || !numPages) return;
  try {
    localStorage.setItem(
      progressKey(id),
      JSON.stringify({ page, numPages, updatedAt: Date.now() })
    );
  } catch {
    // Ignore storage errors
  }
};
