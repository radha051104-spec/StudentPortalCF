// Turns an axios error into one readable sentence
export function errorMessage(error, fallback) {
  const data = error && error.response && error.response.data;
  if (data && data.message) return data.message;
  if (data && data.errors) {
    const first = Object.values(data.errors)[0];
    if (first && first.length) return first[0];
  }
  if (data && data.title) return data.title;
  return fallback;
}
