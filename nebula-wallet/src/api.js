import { getMobileRuntimeConfig } from '../../shared/runtime';
const runtime = getMobileRuntimeConfig('wallet');
const API_BASE = runtime.apiBaseUrl;
async function fetchJson(path, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.json();
}
export async function fetchSubscription(token) {
  return fetchJson('/mobile/v1/subscription', token);
}
export async function fetchSubscriptions(token) {
  return fetchJson('/mobile/v1/subscriptions', token);
}
export async function fetchCatalog() {
  return fetchJson(`/mobile/v1/catalog?surface=${runtime.catalogSurface}`);
}
export async function fetchEntitlements(token) {
  return fetchJson(`/mobile/v1/entitlements?surface=${runtime.catalogSurface}`, token);
}
export async function fetchFulfillment(token) {
  return fetchJson(`/mobile/v1/fulfillment?surface=${runtime.catalogSurface}`, token);
}
export async function fetchAnalytics(token, day) {
  return fetchJson(`/mobile/v1/analytics?day=${day}`, token);
}
export async function fetchWalletDashboard(token, day) {
  const [primarySubscription, subscriptions, catalog, entitlements, fulfillment, analytics] =
    await Promise.all([
      fetchSubscription(token).catch(() => null),
      fetchSubscriptions(token),
      fetchCatalog(),
      fetchEntitlements(token),
      fetchFulfillment(token),
      fetchAnalytics(token, day).catch(() => null),
    ]);
  return {
    primarySubscription,
    subscriptions: subscriptions.subscriptions,
    catalog,
    entitlements,
    fulfillment,
    analytics,
  };
}
