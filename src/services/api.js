export async function fetchApi(path) {
  const response = await fetch(`/api/${path}`)

  if (!response.ok) {
    throw new Error(`API request failed (${response.status}): ${path}`)
  }

  return response.json()
}
