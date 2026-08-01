import { getMobileRuntimeConfig } from '../../shared/runtime';
const runtime = getMobileRuntimeConfig('crypto');
const API_BASE = runtime.apiBaseUrl;
async function fetchJson(path, token, init) {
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
  return response.json();
}
export async function fetchCryptoDashboard(token) {
  return fetchJson('/mobile/v1/crypto/dashboard', token);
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
export async function fetchProviders(token) {
  return fetchJson('/mobile/v1/crypto/providers', token);
}
export async function fetchQuote(token, payload) {
  return fetchJson('/mobile/v1/crypto/quote', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
export async function fetchExecute(token, payload) {
  return fetchJson('/mobile/v1/crypto/execute', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
export async function fetchWalletDexDashboard(token) {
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
