export async function fetchApi(path, options = {}) {
  const response = await fetch(`/api/${path}`, options)

  if (!response.ok) {
    throw new Error(`API request failed (${response.status}): ${path}`)
  }

  return response.json()
}
