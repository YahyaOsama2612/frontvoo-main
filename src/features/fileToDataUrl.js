export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const apiError = (err, fallback) => {
  const body = err?.response?.data;
  if (body?.message) return body.message;
  const source = body?.errors || body;
  if (typeof source === "string") return source;
  if (source && typeof source === "object") {
    const first = Object.values(source)[0];
    const text = Array.isArray(first) ? first[0] : first;
    if (typeof text === "string") return text;
  }
  return fallback;
};
