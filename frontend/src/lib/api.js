const API_BASE = "http://localhost:5000/api";

let accessTokenProvider = null;

function setAccessTokenProvider(provider) {
  accessTokenProvider = typeof provider === "function" ? provider : null;
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  if (path.startsWith("/")) {
    return `${API_BASE}${path}`;
  }
  return `${API_BASE}/${path}`;
}

async function resolveToken(options = {}) {
  if (typeof options.getToken === "function") {
    return options.getToken();
  }

  if (typeof accessTokenProvider === "function") {
    return accessTokenProvider();
  }

  return null;
}

async function apiFetch(path, options = {}) {
  const token = await resolveToken(options);
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error?.message || data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export { API_BASE, apiFetch, setAccessTokenProvider };