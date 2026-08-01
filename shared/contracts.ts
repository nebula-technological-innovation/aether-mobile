export type SubscriptionSummary = {
  user_id: string;
  plan_code: string;
  status: string;
  renewal_date: string;
  monthly_price_usd: number;
  product_code?: string;
  product_name?: string;
  plan_name?: string;
  billing_interval?: string;
  checkout_url?: string;
  feature_flags?: Record<string, boolean>;
  limits?: Record<string, number>;
};

export type SubscriptionsResponse = {
  user_id: string;
  subscriptions: SubscriptionSummary[];
};

export type CatalogPlan = {
  plan_code: string;
  plan_name: string;
  billing_interval: string;
  monthly_price_usd: number;
  featured: boolean;
  checkout_url: string;
  checkout_environment?: string;
  checkout_url_source?: string;
  checkout_urls?: Record<string, string | null>;
  stripe_product_lookup_key: string;
  stripe_price_lookup_key: string;
  stripe_test_product_id?: string;
  stripe_test_price_id?: string;
  stripe_test_payment_link_id?: string;
  stripe_live_product_id?: string;
  stripe_live_price_id?: string;
  stripe_live_payment_link_id?: string;
  fulfillment_type: string;
  target: string;
  fulfillment_notes: string;
  feature_flags: Record<string, boolean>;
  limits: Record<string, number>;
};

export type CatalogProduct = {
  product_code: string;
  product_name: string;
  category: string;
  description: string;
  surfaces: string[];
  plans: CatalogPlan[];
};

export type CatalogResponse = {
  surface: string;
  products: CatalogProduct[];
};

export type EntitlementsResponse = {
  user_id: string;
  surface: string;
  plan_codes: string[];
  included_products: string[];
  feature_flags: Record<string, boolean>;
  limits: Record<string, number>;
};

export type FulfillmentItem = {
  fulfillment_id: string;
  product_code: string;
  plan_code: string;
  title: string;
  status: string;
  type: string;
  target: string;
  activated_at?: string;
  updated_at?: string;
  notes?: string;
};

export type FulfillmentResponse = {
  user_id: string;
  surface: string;
  items: FulfillmentItem[];
};

export type CryptoChainBalance = {
  chain_id: string;
  chain_name: string;
  address: string;
  native_symbol: string;
  native_balance: number;
  usd_value: number;
};

export type CryptoAsset = {
  asset_id: string;
  symbol: string;
  name: string;
  chain: string;
  balance: number;
  price_usd: number;
  value_usd: number;
  change_24h_pct: number;
  verified: boolean;
};

export type CryptoRoute = {
  route_id: string;
  from_asset: string;
  to_asset: string;
  provider: string;
  expected_rate: number;
  price_impact_bps: number;
  estimated_fee_usd: number;
  slippage_bps: number;
};

export type CryptoPosition = {
  position_id: string;
  protocol: string;
  pair: string;
  network: string;
  liquidity_usd: number;
  apr_pct: number;
  rewards_usd: number;
};

export type CryptoActivity = {
  activity_id: string;
  type: string;
  status: string;
  network: string;
  asset_pair: string;
  amount_display: string;
  value_usd: number;
  timestamp: string;
};

export type CryptoDashboardResponse = {
  user_id: string;
  wallet_name: string;
  wallet_address: string;
  portfolio_value_usd: number;
  day_change_pct: number;
  connected_chains: CryptoChainBalance[];
  assets: CryptoAsset[];
  routes: CryptoRoute[];
  positions: CryptoPosition[];
  activity: CryptoActivity[];
};

export type CryptoProvider = {
  provider: string;
  networks: string[];
  configured: boolean;
  mode: string;
  notes?: string;
};

export type CryptoProvidersResponse = {
  providers: CryptoProvider[];
};

export type CryptoQuoteRequest = {
  network: string;
  sell_token: string;
  buy_token: string;
  sell_amount: string;
  taker_address?: string;
  slippage_bps?: number;
};

export type CryptoQuoteResponse = {
  provider: string;
  network: string;
  sell_token: string;
  buy_token: string;
  sell_amount: string;
  buy_amount: string;
  price_impact_bps?: number;
  estimated_fee_usd?: number;
  allowance_spender?: string;
  request_id?: string;
  transaction_to?: string;
  transaction_data?: string;
  transaction_value?: string;
  unsigned_transaction?: string;
  raw: Record<string, unknown>;
};

export type CryptoExecuteResponse = {
  provider: string;
  network: string;
  status: string;
  transaction_hash?: string;
  raw: Record<string, unknown>;
};

export type AnalyticsResponse = {
  day: string;
  active_users: number;
  paying_subscribers: number;
  total_revenue_usd: number;
  arpu_usd: number;
};
