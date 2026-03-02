const API_URL = process.env.NEXT_PUBLIC_API_URL

export async function fetchApi(endpoint: string, options?: RequestInit) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  })
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || 'API error')
  }

  return data
}
