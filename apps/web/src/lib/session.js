const TOKEN_KEY = "sunbeam.accessToken";
const USER_KEY = "sunbeam.user";

// sessionStorage keeps the token out of persistent browser storage. It is cleared
// when the browser tab is closed, which is suitable for this first admin UI.
export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function saveSession(accessToken, user) {
  sessionStorage.setItem(TOKEN_KEY, accessToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function saveAccessToken(accessToken) {
  sessionStorage.setItem(TOKEN_KEY, accessToken);
}

export function getCurrentUser() {
  const value = sessionStorage.getItem(USER_KEY);
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    // A stale value from an older frontend version must not crash the UI.
    clearSession();
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}
