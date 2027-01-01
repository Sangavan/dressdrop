import * as SecureStore from 'expo-secure-store';

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';

const TOKEN_KEY = 'dressdrop_token';
const TIMEOUT_MS = 60_000;

// An error that also remembers the HTTP status (0 = can't reach the server)
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// The login wristband, kept in the phone's secure vault 🔐
export const tokenStore = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

// One function for ALL calls to our API
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = await tokenStore.get();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Give up after 10 seconds (wrong IP / API not running)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      0,
            `Can't reach the server at ${API_URL}. Check your internet connection and try again. (If the shop was quiet, the server may still be waking up 😴)`,
    );
  } finally {
    clearTimeout(timer);
  }

  const data =
    response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : (data?.message ?? `Request failed (${response.status})`);
    throw new ApiError(response.status, message);
  }

  return data as T;
}
