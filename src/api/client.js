export async function saveEnquiry(enquiry) {
  const response = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enquiry) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to save your enquiry. Please try again.');
  return data;
}
