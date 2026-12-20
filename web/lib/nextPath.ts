// After logging in, people go back to where they were: /login?next=/experiences/123

export const loginHref = (next: string) => `/login?next=${encodeURIComponent(next)}`;

// Only paths on our own site. Without this check, a link like /login?next=https://evil.example
// could use our login page to send people somewhere else (an "open redirect").
export function nextPath() {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return null;
  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin && next.startsWith("/")
      ? url.pathname + url.search
      : null;
  } catch {
    return null;
  }
}
