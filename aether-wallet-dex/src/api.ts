import type {
  CatalogResponse,
  CryptoDashboardResponse,
  CryptoExecuteResponse,
  CryptoProvidersResponse,
  CryptoQuoteRequest,
  CryptoQuoteResponse,
  EntitlementsResponse,
  FulfillmentResponse,
} from '../../shared/contracts';
import { getMobileRuntimeConfig } from '../../shared/runtime';

const runtime = getMobileRuntimeConfig('crypto');
const API_BASE = runtime.apiBaseUrl;

export type CryptoWalletDashboard = {
  dashboard: CryptoDashboardResponse;
  catalog: CatalogResponse;
  entitlements: EntitlementsResponse;
  fulfillment: FulfillmentResponse;
  providers: CryptoProvidersResponse;
  liveQuote: CryptoQuoteResponse | null;
};

async function fetchJson<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export async function fetchCryptoDashboard(token: string) {
  return fetchJson<CryptoDashboardResponse>('/mobile/v1/crypto/dashboard', token);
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

export async function fetchProviders(token: string) {
  return fetchJson<CryptoProvidersResponse>('/mobile/v1/crypto/providers', token);
}

export async function fetchQuote(token: string, payload: CryptoQuoteRequest) {
  return fetchJson<CryptoQuoteResponse>('/mobile/v1/crypto/quote', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export type CryptoExecuteRequest = {
  network: string;
  signed_transaction: string;
  request_id?: string;
};

export async function fetchExecute(token: string, payload: CryptoExecuteRequest) {
  return fetchJson<CryptoExecuteResponse>('/mobile/v1/crypto/execute', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function fetchWalletDexDashboard(token: string): Promise<CryptoWalletDashboard> {
  const [dashboard, catalog, entitlements, fulfillment, providers] = await Promise.all([
    fetchCryptoDashboard(token),
    fetchCatalog(token),
    fetchEntitlements(token),
    fetchFulfillment(token),
    fetchProviders(token),
  ]);

  const solanaWallet = dashboard.connected_chains.find((chain) => chain.chain_id === 'solana');
  const jupiterReady = providers.providers.some(
    (provider) => provider.provider === 'jupiter' && provider.configured,
  );
  const liveQuote =
    jupiterReady && solanaWallet
      ? await fetchQuote(token, {
          network: 'solana',
          sell_token: 'So11111111111111111111111111111111111111112',
          buy_token: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
          sell_amount: '10000000',
          taker_address: solanaWallet.address,
          slippage_bps: 50,
        }).catch(() => null)
      : null;

  return {
    dashboard,
    catalog,
    entitlements,
    fulfillment,
    providers,
    liveQuote,
  };
}
