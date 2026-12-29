export const api = async (path, method = "GET", body) => {
  const session = JSON.parse(sessionStorage.getItem("session"));
  const headers = { "Content-Type": "application/json" };
  if (session) headers.Authorization = "Bearer " + session.jwtToken;

  const response = await fetch("/api" + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    if (response.status === 401 && session) {
      sessionStorage.removeItem("session");
      window.location.reload();
    }
    throw new Error(await response.text());
  }
  return response.json();
};
