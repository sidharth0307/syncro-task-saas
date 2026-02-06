const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export async function createOrganization(formData: { name: string; slug: string; ownerEmail: string }) {
  const res = await fetch(`${API_BASE}/organizations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Failed to create organization');
  }

  return res.json();
}