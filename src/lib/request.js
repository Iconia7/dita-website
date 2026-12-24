export class RequestError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/** Fetch JSON. Every failure becomes a RequestError with a message that can be shown to the visitor. */
export async function request(url, { method = 'GET', body, headers } = {}) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: { ...(body && { 'Content-Type': 'application/json' }), ...headers },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new RequestError("We couldn't reach the server. Check your connection and try again.", 0);
  }
  const data = await response.json().catch(() => null);
  if (response.ok && data !== null) return data;
  if (response.status === 429 && !data?.error) {
    throw new RequestError('Too many requests from this network. Try again in a while.', 429, data);
  }
  throw new RequestError(data?.error || 'Something went wrong on our side. Please try again.', response.status, data);
}
