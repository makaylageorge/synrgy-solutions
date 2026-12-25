export async function saveEnquiry(enquiry) {
  if (import.meta.env.VITE_GITHUB_PAGES === 'true') {
    try {
      const key = 'synrgy-preview-enquiries';
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      if (!Array.isArray(stored)) throw new Error('Invalid preview storage');
      const saved = { ...enquiry, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify([...stored, saved]));
      return { enquiry: { id: saved.id, mode: 'browser-preview' }, message: 'Test enquiry saved in this browser only. No email was sent.' };
    } catch {
      throw new Error('Unable to save in this browser. Check that browser storage is enabled and try again.');
    }
  }
  const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enquiry) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to save your enquiry. Please try again.');
  return data;
}
