import {
  AuthStatusResponse,
  AuthUser,
  InventoryItem,
  PrincipalAccessInfo,
  SchoolSettings,
  UserRole,
} from '../types/inventory';

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };

  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status})`);
  }
  return data;
}

export function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return apiRequest<AuthStatusResponse>('/api/auth/status');
}

export function bootstrapAccount(payload: {
  role: UserRole;
  namaLengkap: string;
  password: string;
  kodeAkses: string;
}): Promise<{ token: string; user: AuthUser }> {
  return apiRequest('/api/auth/bootstrap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: {
  role: UserRole;
  namaLengkap: string;
  password: string;
  kodeAkses: string;
}): Promise<{ token: string; user: AuthUser }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function resetPasswordWithAccessCode(payload: {
  role: UserRole;
  kodeAkses: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutAccount(token: string): Promise<{ ok: boolean }> {
  return apiRequest('/api/auth/logout', { method: 'POST' }, token);
}

export function updateCredentials(
  token: string,
  payload: {
    currentPassword: string;
    newNamaLengkap?: string;
    newPassword?: string;
    newKodeAkses?: string;
  }
): Promise<{ ok: boolean; namaLengkap: string }> {
  return apiRequest(
    '/api/auth/update-credentials',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function setupPrincipalAccess(
  token: string,
  payload: {
    currentPassword: string;
    enabled: boolean;
    namaLengkap: string;
    newPassword?: string;
  }
): Promise<{ ok: boolean; principalAccess: PrincipalAccessInfo }> {
  return apiRequest(
    '/api/auth/setup-principal',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchInventory(
  token: string
): Promise<{ items: InventoryItem[] }> {
  return apiRequest('/api/inventory', {}, token);
}

export function createInventoryItem(
  token: string,
  payload: Omit<InventoryItem, 'id'>
): Promise<{ item: InventoryItem }> {
  return apiRequest(
    '/api/inventory',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateInventoryItem(
  token: string,
  id: string,
  payload: Omit<InventoryItem, 'id'>
): Promise<{ item: InventoryItem }> {
  return apiRequest(
    `/api/inventory/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteInventoryItem(
  token: string,
  id: string
): Promise<{ ok: boolean; removedId: string }> {
  return apiRequest(
    `/api/inventory/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function resetDemoInventory(
  token: string
): Promise<{ items: InventoryItem[] }> {
  return apiRequest('/api/inventory/reset-demo', { method: 'POST' }, token);
}

export function fetchSchoolSettings(token: string): Promise<{
  settings: SchoolSettings;
  role: UserRole;
  envAccessCodeConfigured: boolean;
  principalAccess?: PrincipalAccessInfo;
}> {
  return apiRequest('/api/settings', {}, token);
}

export function updateSchoolSettings(
  token: string,
  payload: SchoolSettings
): Promise<{ settings: SchoolSettings }> {
  return apiRequest(
    '/api/settings',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}
