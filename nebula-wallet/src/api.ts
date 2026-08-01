import type {
  AnalyticsResponse,
  CatalogResponse,
  EntitlementsResponse,
  FulfillmentResponse,
  SubscriptionSummary,
  SubscriptionsResponse,
} from '../../shared/contracts';
import { getMobileRuntimeConfig } from '../../shared/runtime';

const runtime = getMobileRuntimeConfig('wallet');
const API_BASE = runtime.apiBaseUrl;

export type WalletDashboard = {
  primarySubscription: SubscriptionSummary | null;
  subscriptions: SubscriptionSummary[];
  catalog: CatalogResponse;
  entitlements: EntitlementsResponse;
  fulfillment: FulfillmentResponse;
  analytics: AnalyticsResponse | null;
};

async function fetchJson<T>(path: string, token?: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchSubscription(token: string) {
  return fetchJson<SubscriptionSummary>('/mobile/v1/subscription', token);
}

export async function fetchSubscriptions(token: string) {
  return fetchJson<SubscriptionsResponse>('/mobile/v1/subscriptions', token);
}

export async function fetchCatalog() {
  return fetchJson<CatalogResponse>(`/mobile/v1/catalog?surface=${runtime.catalogSurface}`);
}

export async function fetchEntitlements(token: string) {
  return fetchJson<EntitlementsResponse>(
    `/mobile/v1/entitlements?surface=${runtime.catalogSurface}`,
    token,
  );
}

export async function fetchFulfillment(token: string) {
  return fetchJson<FulfillmentResponse>(
    `/mobile/v1/fulfillment?surface=${runtime.catalogSurface}`,
    token,
  );
}

export async function fetchAnalytics(token: string, day: string) {
  return fetchJson<AnalyticsResponse>(`/mobile/v1/analytics?day=${day}`, token);
}

export async function fetchWalletDashboard(token: string, day: string): Promise<WalletDashboard> {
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
