import type {
  CatalogResponse,
  EntitlementsResponse,
  FulfillmentResponse,
  SubscriptionSummary,
  SubscriptionsResponse,
} from '../../shared/contracts';
import { getMobileRuntimeConfig } from '../../shared/runtime';

const runtime = getMobileRuntimeConfig('vpn');
const API_BASE = runtime.apiBaseUrl;

export type UsageResponse = {
  user_id: string;
  total_bytes_used: number;
  plan_bytes_limit: number;
  period_start: string;
  period_end: string;
};

export type VpnDashboard = {
  usage: UsageResponse;
  currentSubscription: SubscriptionSummary | null;
  subscriptions: SubscriptionSummary[];
  catalog: CatalogResponse;
  entitlements: EntitlementsResponse;
  fulfillment: FulfillmentResponse;
};

async function fetchJson<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchUsage(token: string) {
  return fetchJson<UsageResponse>('/mobile/v1/usage', token);
}

export async function fetchSubscriptions(token: string) {
  return fetchJson<SubscriptionsResponse>('/mobile/v1/subscriptions', token);
}

export async function fetchCatalog(token: string) {
  return fetchJson<CatalogResponse>(`/mobile/v1/catalog?surface=${runtime.catalogSurface}`, token);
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

export async function fetchVpnDashboard(token: string): Promise<VpnDashboard> {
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
