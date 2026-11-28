const API_BASE = '/api/v1';
const DEVICE_KEY = 'atlas_device_id';
const SESSION_KEY = 'atlas_session_id';
const GEO_KEY = 'atlas_geo_cache';

export interface VisitorLocation {
  city?: string;
  region?: string;
  country?: string;
  ip?: string;
}

let geoPromise: Promise<VisitorLocation> | null = null;

export async function getVisitorLocation(): Promise<VisitorLocation> {
  if (typeof window === 'undefined') return {};
  try {
    const cached = window.sessionStorage.getItem(GEO_KEY);
    if (cached) return JSON.parse(cached) as VisitorLocation;
  } catch {
    // ignore storage errors
  }

  if (geoPromise) return geoPromise;

  geoPromise = (async () => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 3500) : null;
    try {
      const res = await fetch('https://ipwho.is/', { signal: controller?.signal });
      const data = await res.json();
      if (data?.success !== false && (data?.city || data?.country)) {
        const loc: VisitorLocation = {
          city: data.city || '',
          region: data.region || '',
          country: data.country || '',
          ip: data.ip || '',
        };
        window.sessionStorage.setItem(GEO_KEY, JSON.stringify(loc));
        return loc;
      }
    } catch {
      // fall through to backup provider
    } finally {
      if (timer) window.clearTimeout(timer);
    }

    try {
      const res = await fetch('https://freeipapi.com/api/json');
      const data = await res.json();
      if (data?.cityName || data?.countryName) {
        const loc: VisitorLocation = {
          city: data.cityName || '',
          region: data.regionName || '',
          country: data.countryName || '',
          ip: data.ipAddress || '',
        };
        window.sessionStorage.setItem(GEO_KEY, JSON.stringify(loc));
        return loc;
      }
    } catch {
      // ignore geolocation failures
    }
    return {};
  })();

  return geoPromise;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'DEV-0000';
  let existing = window.localStorage.getItem(DEVICE_KEY);
  if (!existing) {
    const chars = '0123456789ABCDEF';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    existing = `DEV-${code}`;
    window.localStorage.setItem(DEVICE_KEY, existing);
  }
  return existing;
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'SES-0000';
  let existing = window.sessionStorage.getItem(SESSION_KEY);
  if (!existing) {
    existing = `SES-${Date.now().toString(36).toUpperCase()}`;
    window.sessionStorage.setItem(SESSION_KEY, existing);
  }
  return existing;
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.message || `Request failed (${res.status})`);
  }
  return payload?.data as T;
}

export interface LeadRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budget?: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  deviceId?: string;
  location?: {
    city?: string;
    region?: string;
    country?: string;
    ip?: string;
  };
  createdAt: string;
}

export interface LeadsResponse {
  leads: LeadRecord[];
  counts: {
    total: number;
    new: number;
    contacted: number;
    closed: number;
  };
}

export interface VisitorDeviceRecord {
  _id: string;
  deviceId: string;
  os: string;
  browser: string;
  deviceType: string;
  screenResolution?: string;
  visitCount: number;
  lastPath: string;
  lastVisitAt: string;
  location?: {
    city?: string;
    country?: string;
    ip?: string;
  };
}

export interface AnalyticsSummaryResponse {
  totalViews: number;
  uniqueDevices: number;
  totalSessions: number;
  totalLeads: number;
  topPages: { path: string; views: number }[];
  recentDevices: VisitorDeviceRecord[];
}

export interface DeviceDossierResponse {
  device: VisitorDeviceRecord;
  views: { _id: string; path: string; title: string; createdAt: string }[];
  leads: LeadRecord[];
}

export async function submitLeadInquiry(input: {
  name: string;
  email: string;
  company?: string;
  service?: string;
  message: string;
  sourcePath?: string;
}) {
  const location = await getVisitorLocation().catch(() => ({}));
  return requestJson<LeadRecord>('/leads', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      deviceId: getOrCreateDeviceId(),
      location,
    }),
  });
}

export async function trackPageView(path: string, title: string) {
  try {
    const location = await getVisitorLocation().catch(() => ({}));
    await fetch(`${API_BASE}/analytics/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: getOrCreateDeviceId(),
        sessionId: getOrCreateSessionId(),
        path,
        title,
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        screenResolution:
          typeof window !== 'undefined'
            ? `${window.screen.width}x${window.screen.height}`
            : '',
        location,
      }),
    });
  } catch {
    // Ignore tracking network errors when backend is offline
  }
}

export async function fetchAllContentFromApi<T>() {
  return requestJson<T>('/content/all');
}

export async function fetchProjectsFromApi<T>() {
  return requestJson<T[]>('/content/projects');
}

export async function fetchBlogsFromApi<T>() {
  return requestJson<T[]>('/content/blogs');
}

export async function createProjectApi<T>(project: Record<string, unknown>) {
  return requestJson<T>('/content/projects', {
    method: 'POST',
    body: JSON.stringify(project),
  });
}

export async function updateProjectApi<T>(slug: string, patch: Record<string, unknown>) {
  return requestJson<T>(`/content/projects/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function deleteProjectApi(slug: string) {
  return requestJson<{ slug: string }>(`/content/projects/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

export async function createBlogApi<T>(blog: Record<string, unknown>) {
  return requestJson<T>('/content/blogs', {
    method: 'POST',
    body: JSON.stringify(blog),
  });
}

export async function updateBlogApi<T>(slug: string, patch: Record<string, unknown>) {
  return requestJson<T>(`/content/blogs/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function deleteBlogApi(slug: string) {
  return requestJson<{ slug: string }>(`/content/blogs/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

export async function updateSiteSectionApi(
  key: 'services' | 'process' | 'pricing' | 'team' | 'testimonials' | 'stats',
  items: unknown[]
) {
  return requestJson<{ key: string; items: unknown[] }>(`/content/sections/${key}`, {
    method: 'PUT',
    body: JSON.stringify({ items }),
  });
}

export interface CareerApplicationRecord {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  portfolioUrl?: string;
  coverNote: string;
  status: 'new' | 'reviewed' | 'shortlisted' | 'rejected';
  createdAt: string;
}

export async function submitCareerApplication(input: {
  name: string;
  email: string;
  phone: string;
  role: string;
  portfolioUrl?: string;
  coverNote: string;
}) {
  return requestJson<CareerApplicationRecord>('/careers/apply', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchCareerApplications() {
  return requestJson<CareerApplicationRecord[]>('/careers/applications');
}

export async function updateCareerApplicationStatus(
  id: string,
  status: CareerApplicationRecord['status']
) {
  return requestJson<CareerApplicationRecord>(`/careers/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteCareerApplication(id: string) {
  return requestJson<{ id: string }>(`/careers/applications/${id}`, {
    method: 'DELETE',
  });
}

export async function loginAdmin(username: string, password: string) {
  return requestJson<{ user: { _id: string; username: string; email: string } }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function logoutAdmin() {
  return requestJson<Record<string, never>>('/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentAdmin() {
  return requestJson<{ _id: string; username: string; email: string }>('/auth/me');
}

export async function fetchLeads(status = '', search = '') {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  if (search.trim()) params.set('search', search.trim());
  const qs = params.toString() ? `?${params.toString()}` : '';
  return requestJson<LeadsResponse>(`/leads${qs}`);
}

export async function updateLeadStatus(id: string, status: 'new' | 'contacted' | 'closed') {
  return requestJson<LeadRecord>(`/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function deleteLead(id: string) {
  return requestJson<{ id: string }>(`/leads/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAnalyticsSummary() {
  return requestJson<AnalyticsSummaryResponse>('/analytics/summary');
}

export async function fetchDeviceDossier(deviceId: string) {
  return requestJson<DeviceDossierResponse>(`/analytics/devices/${encodeURIComponent(deviceId)}`);
}
