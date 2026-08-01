import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { CryptoExecuteResponse, CryptoQuoteResponse } from '../../shared/contracts';
import { formatFlagLabel, getMobileRuntimeConfig } from '../../shared/runtime';

import {
  fetchExecute,
  fetchQuote,
  fetchWalletDexDashboard,
  type CryptoWalletDashboard,
} from './api';

const runtime = getMobileRuntimeConfig('crypto');

const SOLANA_MINTS = {
  sell: 'So11111111111111111111111111111111111111112',
  buy: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
};

type QuoteFormState = {
  network: string;
  sellToken: string;
  buyToken: string;
  sellAmount: string;
  takerAddress: string;
  slippageBps: string;
};

function formatCurrency(value?: number) {
  if (value === undefined || value === null) return 'n/a';
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function formatCompactNumber(value?: number) {
  if (value === undefined || value === null) return 'n/a';
  return Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);
}

function truncate(value?: string | null, limit = 180) {
  if (!value) return 'n/a';
  if (value.length <= limit) return value;
  return `${value.slice(0, limit)}…`;
}

function parseBps(value: string) {
  const next = Number.parseInt(value, 10);
  return Number.isFinite(next) ? next : undefined;
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
      {children}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  helperText,
  multiline = false,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  multiline?: boolean;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 5 : 1}
        placeholder={placeholder}
        placeholderTextColor="#607696"
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
      />
      {helperText ? <Text style={styles.fieldHelper}>{helperText}</Text> : null}
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' ? styles.buttonSecondary : styles.buttonPrimary,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'secondary' ? styles.buttonTextSecondary : styles.buttonTextPrimary,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function QuotePreview({ quote }: { quote: CryptoQuoteResponse }) {
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>Quote preview</Text>
        <Text style={styles.badgeMuted}>{quote.provider}</Text>
      </View>
      <Text style={styles.cardText}>
        {quote.network} · {quote.sell_token} → {quote.buy_token}
      </Text>
      <Text style={styles.cardHint}>
        Sell {quote.sell_amount} · Buy {quote.buy_amount} · Impact {quote.price_impact_bps ?? 'n/a'}{' '}
        bps
      </Text>
      <Text style={styles.cardHint}>
        Fee {formatCurrency(quote.estimated_fee_usd)} · Allowance spender{' '}
        {truncate(quote.allowance_spender, 56)}
      </Text>
      <Text style={styles.cardHint}>Request ID {quote.request_id ?? 'n/a'}</Text>
      <Text style={styles.cardHint}>
        Transaction target {truncate(quote.transaction_to, 56)} · value{' '}
        {truncate(quote.transaction_value, 32)}
      </Text>
      <Text style={styles.cardHint}>
        Unsigned payload:{' '}
        {quote.unsigned_transaction ? 'available' : 'not returned by this provider'}
      </Text>
      {quote.unsigned_transaction ? (
        <View style={styles.codeBlock}>
          <Text selectable style={styles.codeText}>
            {truncate(quote.unsigned_transaction, 360)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  const [dashboard, setDashboard] = React.useState<CryptoWalletDashboard | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [quoteForm, setQuoteForm] = React.useState<QuoteFormState>({
    network: 'solana',
    sellToken: SOLANA_MINTS.sell,
    buyToken: SOLANA_MINTS.buy,
    sellAmount: '10000000',
    takerAddress: '',
    slippageBps: '50',
  });

  const [quote, setQuote] = React.useState<CryptoQuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = React.useState(false);
  const [quoteError, setQuoteError] = React.useState<string | null>(null);

  const [requestId, setRequestId] = React.useState('');
  const [signedTransaction, setSignedTransaction] = React.useState('');
  const [executionLoading, setExecutionLoading] = React.useState(false);
  const [executionError, setExecutionError] = React.useState<string | null>(null);
  const [executionResult, setExecutionResult] = React.useState<CryptoExecuteResponse | null>(null);

  const seededDefaults = React.useRef(false);

  React.useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await fetchWalletDexDashboard(runtime.demoToken);
        if (!active) return;
        setDashboard(next);
        setQuote(next.liveQuote);
        setQuoteError(null);
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof Error ? loadError.message : 'Unable to load crypto wallet dashboard',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!dashboard || seededDefaults.current) return;

    const firstChain = dashboard.dashboard.connected_chains[0];
    const liveQuote = dashboard.liveQuote;

    setQuoteForm((current) => ({
      network: current.network || liveQuote?.network || firstChain?.chain_id || 'solana',
      sellToken: current.sellToken || liveQuote?.sell_token || SOLANA_MINTS.sell,
      buyToken: current.buyToken || liveQuote?.buy_token || SOLANA_MINTS.buy,
      sellAmount: current.sellAmount || liveQuote?.sell_amount || '10000000',
      takerAddress: current.takerAddress || dashboard.dashboard.wallet_address || '',
      slippageBps: current.slippageBps || String(liveQuote?.price_impact_bps ?? 50),
    }));

    setRequestId(liveQuote?.request_id ?? '');
    seededDefaults.current = true;
  }, [dashboard]);

  const activeQuote = quote;
  const featureEntries = Object.entries(dashboard?.entitlements.feature_flags ?? {}).filter(
    ([, enabled]) => enabled,
  );
  const configuredProviders =
    dashboard?.providers.providers.filter((provider) => provider.configured) ?? [];
  const allProviders = dashboard?.providers.providers ?? [];

  async function handleLoadQuote() {
    setQuoteLoading(true);
    setQuoteError(null);
    setExecutionError(null);
    setExecutionResult(null);

    try {
      const next = await fetchQuote(runtime.demoToken, {
        network: quoteForm.network.trim() || 'solana',
        sell_token: quoteForm.sellToken.trim() || SOLANA_MINTS.sell,
        buy_token: quoteForm.buyToken.trim() || SOLANA_MINTS.buy,
        sell_amount: quoteForm.sellAmount.trim(),
        taker_address: quoteForm.takerAddress.trim() || undefined,
        slippage_bps: parseBps(quoteForm.slippageBps),
      });

      setQuote(next);
      setRequestId(next.request_id ?? '');
    } catch (loadError) {
      setQuoteError(
        loadError instanceof Error ? loadError.message : 'Unable to load execution quote',
      );
    } finally {
      setQuoteLoading(false);
    }
  }

  async function handleExecute() {
    setExecutionLoading(true);
    setExecutionError(null);
    setExecutionResult(null);

    const payload = signedTransaction.trim();
    if (!payload) {
      setExecutionError(
        'Paste a signed transaction before submitting to the backend execute rail.',
      );
      setExecutionLoading(false);
      return;
    }

    const needsRequestId =
      (activeQuote?.provider ?? '').toLowerCase() === 'jupiter' ||
      quoteForm.network.trim().toLowerCase() === 'solana';
    if (needsRequestId && !requestId.trim()) {
      setExecutionError(
        'This quote path requires a request ID from the provider response before execution.',
      );
      setExecutionLoading(false);
      return;
    }

    try {
      const next = await fetchExecute(runtime.demoToken, {
        network: quoteForm.network.trim() || activeQuote?.network || 'solana',
        signed_transaction: payload,
        request_id: requestId.trim() || undefined,
      });
      setExecutionResult(next);
    } catch (executeError) {
      setExecutionError(
        executeError instanceof Error
          ? executeError.message
          : 'Unable to submit signed transaction',
      );
    } finally {
      setExecutionLoading(false);
    }
  }

  function useDashboardWallet() {
    if (!dashboard?.dashboard.wallet_address) return;
    setQuoteForm((current) => ({
      ...current,
      takerAddress: dashboard.dashboard.wallet_address,
    }));
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Aether Wallet DEX</Text>
          <Text style={styles.title}>
            Multi-chain self-custody, swap routing, portfolio tracking, and liquidity visibility.
          </Text>
          <Text style={styles.heroText}>
            Flavor {runtime.flavor.displayName} · Surface {runtime.catalogSurface} · API{' '}
            {runtime.apiBaseUrl}
          </Text>
          <Text style={styles.heroText}>
            Demo wallet {dashboard?.dashboard.wallet_address ?? 'loading'} · voice{' '}
            {runtime.flavor.features.voice ? 'on' : 'off'} · offline mode{' '}
            {runtime.flavor.features.offlineMode ? 'on' : 'off'}
          </Text>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Signing happens outside this app/runtime unless we wire a real wallet SDK later. The
            client only collects quote inputs, a signed transaction, and a request ID when the
            provider needs one.
          </Text>
        </View>

        {loading ? (
          <View style={styles.notice}>
            <ActivityIndicator color="#7dd3fc" />
            <Text style={[styles.noticeText, styles.noticeTextSpacing]}>
              Loading wallet portfolio, DEX routes, and provisioning state…
            </Text>
          </View>
        ) : null}

        {error ? (
          <View style={[styles.notice, styles.noticeDanger]}>
            <Text style={styles.noticeText}>{error}</Text>
          </View>
        ) : null}

        {dashboard ? (
          <>
            <Section
              title="Execution rail"
              subtitle="Quote from the backend, hand the unsigned payload to an external signer, then submit the signed result back to the execute endpoint."
            >
              <View style={styles.metricGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Configured providers</Text>
                  <Text style={styles.metricValue}>
                    {configuredProviders.length}/{allProviders.length}
                  </Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Signing policy</Text>
                  <Text style={styles.metricValue}>External</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Execute endpoint</Text>
                  <Text style={styles.metricValue}>Ready</Text>
                </View>
              </View>

              <View style={styles.chipRow}>
                <Text style={styles.chip}>No private keys stored</Text>
                <Text style={styles.chip}>Request ID optional where provider allows it</Text>
                <Text style={styles.chip}>Signed payload submitted server-side</Text>
              </View>

              <Field
                helperText="Pick the chain or network you want the quote/execution rail to use."
                label="Network"
                placeholder="solana"
                value={quoteForm.network}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, network: value }))
                }
              />

              <Field
                helperText="Token you are selling. Defaults to wrapped SOL for the Solana live route."
                label="Sell token"
                placeholder={SOLANA_MINTS.sell}
                value={quoteForm.sellToken}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, sellToken: value }))
                }
              />

              <Field
                helperText="Token you want to receive."
                label="Buy token"
                placeholder={SOLANA_MINTS.buy}
                value={quoteForm.buyToken}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, buyToken: value }))
                }
              />

              <Field
                helperText="Amount in chain-native base units or the amount format expected by your signer/quote provider."
                label="Sell amount"
                keyboardType="numeric"
                placeholder="10000000"
                value={quoteForm.sellAmount}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, sellAmount: value }))
                }
              />

              <View style={styles.rowBetween}>
                <Text style={styles.fieldLabel}>Taker address</Text>
                <ActionButton
                  label="Use dashboard wallet"
                  variant="secondary"
                  onPress={useDashboardWallet}
                />
              </View>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="Wallet address"
                placeholderTextColor="#607696"
                style={styles.input}
                value={quoteForm.takerAddress}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, takerAddress: value }))
                }
              />
              <Text style={styles.fieldHelper}>
                The backend uses this address for quote assembly. No key material is ever stored
                here.
              </Text>

              <Field
                helperText="Optional. Leave blank if the provider or route does not require a custom slippage bound."
                label="Slippage bps"
                keyboardType="numeric"
                placeholder="50"
                value={quoteForm.slippageBps}
                onChangeText={(value) =>
                  setQuoteForm((current) => ({ ...current, slippageBps: value }))
                }
              />

              <View style={styles.buttonRow}>
                <ActionButton
                  label={quoteLoading ? 'Loading quote…' : 'Load quote'}
                  disabled={quoteLoading}
                  onPress={handleLoadQuote}
                />
                <ActionButton
                  label="Clear quote"
                  variant="secondary"
                  onPress={() => setQuote(null)}
                />
              </View>

              {quoteLoading ? (
                <View style={styles.notice}>
                  <ActivityIndicator color="#7dd3fc" />
                  <Text style={[styles.noticeText, styles.noticeTextSpacing]}>
                    Fetching live route and execution payload…
                  </Text>
                </View>
              ) : null}

              {quoteError ? (
                <View style={[styles.notice, styles.noticeDanger]}>
                  <Text style={styles.noticeText}>{quoteError}</Text>
                </View>
              ) : null}

              {activeQuote ? <QuotePreview quote={activeQuote} /> : null}

              <Field
                helperText="Paste the externally signed transaction here. This is the only payload the execute rail needs."
                label="Signed transaction"
                multiline
                placeholder="Paste signed transaction or raw signed payload"
                value={signedTransaction}
                onChangeText={setSignedTransaction}
              />

              <Field
                helperText="Required for Jupiter/Solana routes and optional for some EVM flows."
                label="Request ID"
                placeholder="request_id from quote response"
                value={requestId}
                onChangeText={setRequestId}
              />

              <Text style={styles.cardHint}>
                If your signer returns an unsigned payload instead of a signed blob, sign it in your
                wallet SDK or hardware wallet first, then paste the resulting signed transaction
                here.
              </Text>

              <View style={styles.buttonRow}>
                <ActionButton
                  label={executionLoading ? 'Submitting…' : 'Submit signed transaction'}
                  disabled={executionLoading}
                  onPress={handleExecute}
                />
                <ActionButton
                  label="Reset execution"
                  variant="secondary"
                  onPress={() => {
                    setSignedTransaction('');
                    setRequestId(activeQuote?.request_id ?? '');
                    setExecutionResult(null);
                    setExecutionError(null);
                  }}
                />
              </View>

              {executionLoading ? (
                <View style={styles.notice}>
                  <ActivityIndicator color="#7dd3fc" />
                  <Text style={[styles.noticeText, styles.noticeTextSpacing]}>
                    Submitting to the backend execute rail…
                  </Text>
                </View>
              ) : null}

              {executionError ? (
                <View style={[styles.notice, styles.noticeDanger]}>
                  <Text style={styles.noticeText}>{executionError}</Text>
                </View>
              ) : null}

              {executionResult ? (
                <View style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>Execution result</Text>
                    <Text style={styles.badge}>{executionResult.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.cardText}>
                    {executionResult.provider} · {executionResult.network}
                  </Text>
                  <Text style={styles.cardHint}>
                    Transaction hash {truncate(executionResult.transaction_hash, 56)}
                  </Text>
                  <View style={styles.codeBlock}>
                    <Text selectable style={styles.codeText}>
                      {JSON.stringify(executionResult.raw, null, 2)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </Section>

            <Section
              title="Portfolio"
              subtitle="Cross-chain balances and day change surfaced from the crypto dashboard contract."
            >
              <View style={styles.metricGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Portfolio value</Text>
                  <Text style={styles.metricValue}>
                    {formatCurrency(dashboard.dashboard.portfolio_value_usd)}
                  </Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>24h move</Text>
                  <Text style={styles.metricValue}>
                    {dashboard.dashboard.day_change_pct.toFixed(2)}%
                  </Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricLabel}>Connected chains</Text>
                  <Text style={styles.metricValue}>
                    {dashboard.dashboard.connected_chains.length}
                  </Text>
                </View>
              </View>
              {dashboard.dashboard.connected_chains.map((chain) => (
                <View key={chain.chain_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{chain.chain_name}</Text>
                    <Text style={styles.badgeMuted}>{chain.native_symbol}</Text>
                  </View>
                  <Text style={styles.cardText}>{chain.address}</Text>
                  <Text style={styles.cardHint}>
                    {chain.native_balance} {chain.native_symbol} · {formatCurrency(chain.usd_value)}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="Assets"
              subtitle="Verified token balances and their current USD exposure."
            >
              {dashboard.dashboard.assets.map((asset) => (
                <View key={asset.asset_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{asset.symbol}</Text>
                    <Text style={styles.badge}>
                      {asset.change_24h_pct >= 0
                        ? `+${asset.change_24h_pct.toFixed(1)}%`
                        : `${asset.change_24h_pct.toFixed(1)}%`}
                    </Text>
                  </View>
                  <Text style={styles.cardText}>
                    {asset.name} · {asset.chain}
                  </Text>
                  <Text style={styles.cardHint}>
                    {formatCompactNumber(asset.balance)} units · {formatCurrency(asset.value_usd)}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="DEX routes"
              subtitle="Best currently available swap paths exposed by the route planner."
            >
              {dashboard.dashboard.routes.map((route) => (
                <View key={route.route_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>
                      {route.from_asset} → {route.to_asset}
                    </Text>
                    <Text style={styles.badgeMuted}>{route.provider}</Text>
                  </View>
                  <Text style={styles.cardHint}>
                    Rate {route.expected_rate} · Price impact {route.price_impact_bps} bps · Fee{' '}
                    {formatCurrency(route.estimated_fee_usd)}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="Provider rails"
              subtitle="Which live quote and chain providers are actually configured for this environment."
            >
              {dashboard.providers.providers.map((provider) => (
                <View key={provider.provider} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{provider.provider}</Text>
                    <Text style={provider.configured ? styles.badge : styles.badgeMuted}>
                      {provider.configured ? 'READY' : 'PENDING'}
                    </Text>
                  </View>
                  <Text style={styles.cardText}>{provider.networks.join(', ')}</Text>
                  <Text style={styles.cardHint}>{provider.notes ?? provider.mode}</Text>
                </View>
              ))}
            </Section>

            <Section
              title="Liquidity positions"
              subtitle="DeFi LP exposure, APR, and accrued rewards."
            >
              {dashboard.dashboard.positions.map((position) => (
                <View key={position.position_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{position.pair}</Text>
                    <Text style={styles.badgeMuted}>{position.protocol}</Text>
                  </View>
                  <Text style={styles.cardText}>{position.network}</Text>
                  <Text style={styles.cardHint}>
                    Liquidity {formatCurrency(position.liquidity_usd)} · APR{' '}
                    {position.apr_pct.toFixed(1)}% · Rewards {formatCurrency(position.rewards_usd)}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="Recent activity"
              subtitle="Transaction feed across swaps, sends, and liquidity events."
            >
              {dashboard.dashboard.activity.map((item) => (
                <View key={item.activity_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{formatFlagLabel(item.type)}</Text>
                    <Text style={styles.badge}>{item.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.cardText}>
                    {item.asset_pair} · {item.network}
                  </Text>
                  <Text style={styles.cardHint}>
                    {item.amount_display} · {formatCurrency(item.value_usd)} ·{' '}
                    {new Date(item.timestamp).toLocaleString()}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="Plans and entitlements"
              subtitle="Crypto plan catalog plus currently enabled wallet/DEX capabilities."
            >
              <View style={styles.chipRow}>
                {featureEntries.map(([feature]) => (
                  <Text key={feature} style={styles.chip}>
                    {formatFlagLabel(feature)}
                  </Text>
                ))}
              </View>
              {dashboard.catalog.products.map((product) => (
                <View key={product.product_code} style={styles.card}>
                  <Text style={styles.cardTitle}>{product.product_name}</Text>
                  <Text style={styles.cardText}>{product.description}</Text>
                  <Text style={styles.cardHint}>
                    Featured plan{' '}
                    {(product.plans.find((plan) => plan.featured) ?? product.plans[0]).plan_name}
                  </Text>
                </View>
              ))}
            </Section>

            <Section
              title="Provisioning"
              subtitle="Wallet and DEX delivery state for the current account."
            >
              {dashboard.fulfillment.items.map((item) => (
                <View key={item.fulfillment_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.badge}>{item.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.cardText}>{item.type}</Text>
                  <Text style={styles.cardHint}>{item.notes ?? 'No additional notes.'}</Text>
                </View>
              ))}
            </Section>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#02060f',
  },
  container: {
    padding: 20,
    gap: 18,
  },
  hero: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#07111f',
    borderWidth: 1,
    borderColor: '#1c334f',
    gap: 10,
  },
  eyebrow: {
    color: '#7dd3fc',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    color: '#eef4ff',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  heroText: {
    color: '#9fb1d4',
    fontSize: 14,
    lineHeight: 20,
  },
  notice: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#07111f',
    borderWidth: 1,
    borderColor: '#2b5a83',
    gap: 8,
  },
  noticeDanger: {
    borderColor: '#7f1d1d',
    backgroundColor: '#2a1115',
  },
  noticeText: {
    color: '#dbe8ff',
    fontSize: 14,
    lineHeight: 20,
  },
  noticeTextSpacing: {
    marginTop: 2,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: '#eef4ff',
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: '#8ea4ca',
    fontSize: 14,
    lineHeight: 20,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    minWidth: 140,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#071727',
    borderWidth: 1,
    borderColor: '#17365b',
    gap: 4,
  },
  metricLabel: {
    color: '#8ea4ca',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metricValue: {
    color: '#f8fbff',
    fontSize: 22,
    fontWeight: '700',
  },
  card: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#071727',
    borderWidth: 1,
    borderColor: '#17365b',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: '#eef4ff',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  cardText: {
    color: '#d6e0f5',
    fontSize: 14,
  },
  cardHint: {
    color: '#8ea4ca',
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    color: '#d8f5ff',
    backgroundColor: '#13324d',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  badgeMuted: {
    color: '#b5c9ea',
    backgroundColor: '#102033',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    color: '#d8f5ff',
    backgroundColor: '#13324d',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    color: '#dbe8ff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  fieldHelper: {
    color: '#8ea4ca',
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    backgroundColor: '#091b2f',
    borderColor: '#1d3c60',
    borderWidth: 1,
    borderRadius: 16,
    color: '#f4f8ff',
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputMultiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  button: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: '#7dd3fc',
    borderColor: '#7dd3fc',
  },
  buttonSecondary: {
    backgroundColor: '#071727',
    borderColor: '#294d73',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonPressed: {
    transform: [{ scale: 0.985 }],
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  buttonTextPrimary: {
    color: '#04121e',
  },
  buttonTextSecondary: {
    color: '#d8f5ff',
  },
  codeBlock: {
    backgroundColor: '#03111e',
    borderWidth: 1,
    borderColor: '#17365b',
    borderRadius: 16,
    padding: 12,
  },
  codeText: {
    color: '#d8f5ff',
    fontFamily: 'Courier',
    fontSize: 12,
    lineHeight: 17,
  },
});
