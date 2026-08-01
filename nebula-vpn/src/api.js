import { getMobileRuntimeConfig } from '../../shared/runtime';
const runtime = getMobileRuntimeConfig('vpn');
const API_BASE = runtime.apiBaseUrl;
async function fetchJson(path, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.json();
}
export async function fetchUsage(token) {
  return fetchJson('/mobile/v1/usage', token);
}
export async function fetchSubscriptions(token) {
  return fetchJson('/mobile/v1/subscriptions', token);
}
export async function fetchCatalog(token) {
  return fetchJson(`/mobile/v1/catalog?surface=${runtime.catalogSurface}`, token);
}
export async function fetchEntitlements(token) {
  return fetchJson(`/mobile/v1/entitlements?surface=${runtime.catalogSurface}`, token);
}
export async function fetchFulfillment(token) {
  return fetchJson(`/mobile/v1/fulfillment?surface=${runtime.catalogSurface}`, token);
}
export async function fetchVpnDashboard(token) {
  const [usage, subscriptions, catalog, entitlements, fulfillment] = await Promise.all([
    fetchUsage(token),
    fetchSubscriptions(token),
    fetchCatalog(token),
    fetchEntitlements(token),
    fetchFulfillment(token),
  ]);
  const currentSubscription =
    subscriptions.subscriptions.find(
      (subscription) => subscription.product_code === 'nebula-vpn',
    ) ?? null;
  return {
    usage,
    currentSubscription,
    subscriptions: subscriptions.subscriptions,
    catalog,
    entitlements,
    fulfillment,
  };
}
