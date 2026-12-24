export async function createRequest(payload) {
  const response = await fetch('/api/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const result = await response.json()

  if (!response.ok) throw new Error(result.error || 'Не удалось отправить заявку.')
  return result
}
