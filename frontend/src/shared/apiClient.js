export const HTTP_NOT_FOUND = 404;

/** `code` and `userMessage` come from the backend, and are missing if it did not answer. */
export class ApiError extends Error {
  constructor(status, { code, message } = {}) {
    super(`Request failed with status ${status}`);
    this.status = status;
    this.code = code;
    this.userMessage = message;
  }
}

export function getJson(url, signal) {
  return requestJson(url, { signal });
}

export function postJson(url, body) {
  return requestJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** The backend answers a delete with an empty body, so there is nothing to return. */
export async function sendDelete(url) {
  await request(url, { method: 'DELETE' });
}

async function requestJson(url, options) {
  const response = await request(url, options);
  return response.json();
}

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorBody(response));
  }
  return response;
}

async function readErrorBody(response) {
  try {
    return await response.json();
  } catch {
    // If the backend is down, the error comes from a server in between, without JSON.
    return undefined;
  }
}
