import { defaultServices, defaultBlogs } from '../data/defaultContent.js';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');

const envApiUrl = import.meta.env.VITE_API_URL;
const root = envApiUrl
  ? envApiUrl.replace(/\/$/, '')
  : isLocalhost
  ? 'http://localhost:8003/api'
  : null;

export async function api(path, options = {}) {
  if (!root) {
    throw new Error('API server is not configured for static environment');
  }

  const r = await fetch(root + path, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const text = await r.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: 'Unexpected server response' };
  }

  if (!r.ok) {
    throw new Error(data?.error || 'Request failed');
  }

  return data;
}

export const getServices = async () => {
  if (!root) return defaultServices;
  try {
    const res = await api('/services');
    if (Array.isArray(res) && res.length > 0) return res;
    return defaultServices;
  } catch {
    return defaultServices;
  }
};

export const getService = async (slug) => {
  if (!root) {
    const match = defaultServices.find((s) => s.slug === slug);
    if (match) return match;
    throw new Error('Service not found');
  }
  try {
    const res = await api('/services/' + encodeURIComponent(slug));
    if (res && (res.name || res.title)) return res;
    const match = defaultServices.find((s) => s.slug === slug);
    if (match) return match;
    throw new Error('Service not found');
  } catch (err) {
    const match = defaultServices.find((s) => s.slug === slug);
    if (match) return match;
    throw err;
  }
};

export const getBlogs = async () => {
  if (!root) return defaultBlogs;
  try {
    const res = await api('/blogs');
    if (Array.isArray(res) && res.length > 0) return res;
    return defaultBlogs;
  } catch {
    return defaultBlogs;
  }
};

export const getBlog = async (slug) => {
  if (!root) {
    const match = defaultBlogs.find((b) => b.slug === slug);
    if (match) return match;
    throw new Error('Blog not found');
  }
  try {
    const res = await api('/blogs/' + encodeURIComponent(slug));
    if (res && res.title) return res;
    const match = defaultBlogs.find((b) => b.slug === slug);
    if (match) return match;
    throw new Error('Blog not found');
  } catch (err) {
    const match = defaultBlogs.find((b) => b.slug === slug);
    if (match) return match;
    throw err;
  }
};
