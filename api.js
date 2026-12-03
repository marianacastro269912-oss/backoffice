function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function saveUser(user) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function getUserId() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY));
    if (user && (user.id || user._id)) return user.id || user._id;
  } catch (_) {}
  try {
    const part = getToken().split(".")[1];
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return payload.id || payload._id || payload.userId || null;
  } catch (_) {
    return null;
  }
}

function hasValidToken() {
  const token = getToken();
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.exp && payload.exp * 1000 < Date.now()) return false;
    } catch (_) { }
  }
  return true;
}

function requireAuth() {
  if (!hasValidToken()) {
    clearSession();
    window.location.replace("login.html");
  }
}

function redirectIfLoggedIn() {
  if (hasValidToken()) window.location.replace("home.html");
}

function logout() {
  clearSession();
  window.location.replace("login.html");
}

async function apiFetch(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers["auth-token"] = getToken();

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (_) {
    throw new Error("No se pudo conectar con el servidor.");
  }

  let data = null;
  try { data = await response.json(); } catch (_) { /* sin cuerpo */ }

  if (response.status === 401 && auth) {
    logout();
    throw new Error("Tu sesión expiró. Inicia sesión de nuevo.");
  }
  if (!response.ok) {
    const msg = data && (data.message || data.error || data.msg);
    throw new Error(Array.isArray(msg) ? msg.join(", ") : msg || `Error ${response.status}`);
  }
  return data;
}

function showMessage(el, text, type = "error") {
  el.textContent = text;
  el.className = `msg msg--${type}`;
  el.hidden = !text;
}
