import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CatalogProduct, SubscriptionSummary } from '../../shared/contracts';
import { formatFlagLabel, getMobileRuntimeConfig } from '../../shared/runtime';

import { fetchWalletDashboard, type WalletDashboard } from './api';

const runtime = getMobileRuntimeConfig('wallet');
const analyticsDay = '2026-03-26';

function formatCurrency(value?: number) {
  if (value === undefined || value === null) return 'n/a';
  return `$${value.toFixed(2)}`;
}

function formatDate(value?: string) {
  if (!value) return 'n/a';
  return new Date(value).toLocaleDateString();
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

function SubscriptionCard({ subscription }: { subscription: SubscriptionSummary }) {
  const featureCount = Object.values(subscription.feature_flags ?? {}).filter(Boolean).length;
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>{subscription.product_name ?? subscription.plan_code}</Text>
        <Text style={styles.badge}>{subscription.status.toUpperCase()}</Text>
      </View>
      <Text style={styles.cardText}>{subscription.plan_name ?? subscription.plan_code}</Text>
      <Text style={styles.cardText}>
        Renews {formatDate(subscription.renewal_date)} ·{' '}
        {formatCurrency(subscription.monthly_price_usd)}/{subscription.billing_interval ?? 'month'}
      </Text>
      <Text style={styles.cardHint}>{featureCount} server-managed feature flags active</Text>
    </View>
  );
}

function ProductCard({ product }: { product: CatalogProduct }) {
  const featuredPlan = product.plans.find((plan) => plan.featured) ?? product.plans[0];
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.cardTitle}>{product.product_name}</Text>
        <Text style={styles.badgeMuted}>{product.category.toUpperCase()}</Text>
      </View>
      <Text style={styles.cardText}>{product.description}</Text>
      <Text style={styles.cardHint}>
        {featuredPlan.plan_name} · {formatCurrency(featuredPlan.monthly_price_usd)}/
        {featuredPlan.billing_interval}
      </Text>
      <Text style={styles.cardHint}>{featuredPlan.fulfillment_notes}</Text>
    </View>
  );
}

export default function App() {
  const [dashboard, setDashboard] = React.useState<WalletDashboard | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await fetchWalletDashboard(runtime.demoToken, analyticsDay);
        if (!active) return;
        setDashboard(next);
        setError(null);
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof Error ? loadError.message : 'Unable to load wallet dashboard',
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

  const featureEntries = Object.entries(dashboard?.entitlements.feature_flags ?? {}).filter(
    ([, enabled]) => enabled,
  );
  const limitEntries = Object.entries(dashboard?.entitlements.limits ?? {});

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Nebula Wallet</Text>
          <Text style={styles.title}>
            Subscriptions, products, fulfillment, and app access in one mobile control surface.
          </Text>
          <Text style={styles.heroText}>
            Flavor {runtime.flavor.displayName} · Surface {runtime.catalogSurface} · API{' '}
            {runtime.apiBaseUrl}
          </Text>
          <Text style={styles.heroText}>
            Free tier:{' '}
            {runtime.flavor.freeTier.subscriptionRequired ? 'subscription required' : 'optional'} ·
            monthly message limit {runtime.flavor.freeTier.monthlyMessageLimit}
          </Text>
        </View>

        {loading ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Loading wallet subscriptions and fulfillment fabric…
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
              title="Primary subscription"
              subtitle="The current lead plan surfaced from the billing layer, enriched with product and feature metadata."
            >
              {dashboard.primarySubscription ? (
                <SubscriptionCard subscription={dashboard.primarySubscription} />
              ) : (
                <Text style={styles.empty}>No primary subscription returned.</Text>
              )}
            </Section>

            <Section
              title="Portfolio subscriptions"
              subtitle="Every active or trialing app plan wired through the shared subscription catalog."
            >
              {dashboard.subscriptions.map((subscription) => (
                <SubscriptionCard key={subscription.plan_code} subscription={subscription} />
              ))}
            </Section>

            <Section
              title="Entitlements"
              subtitle="Feature flags and limits aggregated across the user’s active subscriptions."
            >
              <View style={styles.chipRow}>
                {featureEntries.map(([feature]) => (
                  <Text key={feature} style={styles.chip}>
                    {formatFlagLabel(feature)}
                  </Text>
                ))}
              </View>
              <View style={styles.limitGrid}>
                {limitEntries.map(([limit, value]) => (
                  <View key={limit} style={styles.metricCard}>
                    <Text style={styles.metricLabel}>{formatFlagLabel(limit)}</Text>
                    <Text style={styles.metricValue}>{value}</Text>
                  </View>
                ))}
              </View>
            </Section>

            <Section
              title="Product catalog"
              subtitle="Featured plans and fulfillment notes exposed from the canonical app catalog."
            >
              {dashboard.catalog.products.map((product) => (
                <ProductCard key={product.product_code} product={product} />
              ))}
            </Section>

            <Section
              title="Fulfillment state"
              subtitle="What has been provisioned for this user across the app portfolio."
            >
              {dashboard.fulfillment.items.map((item) => (
                <View key={item.fulfillment_id} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.badge}>{item.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.cardText}>{item.type}</Text>
                  <Text style={styles.cardHint}>
                    {item.notes ?? 'No additional fulfillment notes.'}
                  </Text>
                  <Text style={styles.cardHint}>Target {item.target}</Text>
                </View>
              ))}
            </Section>

            <Section
              title="Revenue analytics"
              subtitle="Daily revenue snapshot from the shared analytics endpoint."
            >
              {dashboard.analytics ? (
                <View style={styles.limitGrid}>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Active users</Text>
                    <Text style={styles.metricValue}>{dashboard.analytics.active_users}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Paying subscribers</Text>
                    <Text style={styles.metricValue}>{dashboard.analytics.paying_subscribers}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Revenue</Text>
                    <Text style={styles.metricValue}>
                      {formatCurrency(dashboard.analytics.total_revenue_usd)}
                    </Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>ARPU</Text>
                    <Text style={styles.metricValue}>
                      {formatCurrency(dashboard.analytics.arpu_usd)}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.empty}>No analytics snapshot returned for {analyticsDay}.</Text>
              )}
            </Section>

            <Section
              title="Flavor-gated local features"
              subtitle="Client-side feature posture derived from the shared flavor registry and mirrored into native build outputs."
            >
              <View style={styles.chipRow}>
                {Object.entries(runtime.flavor.features).map(([feature, enabled]) => (
                  <Text key={feature} style={enabled ? styles.chip : styles.chipMuted}>
                    {formatFlagLabel(feature)} {enabled ? 'On' : 'Off'}
                  </Text>
                ))}
              </View>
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
    backgroundColor: '#04111f',
  },
  container: {
    padding: 20,
    gap: 18,
  },
  hero: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#0a1b31',
    borderWidth: 1,
    borderColor: '#17365b',
    gap: 10,
  },
  eyebrow: {
    color: '#7dd3fc',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  title: {
    color: '#eef4ff',
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 36,
  },
  heroText: {
    color: '#9fb1d4',
    fontSize: 14,
    lineHeight: 20,
  },
  notice: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#0a1b31',
    borderWidth: 1,
    borderColor: '#1f4b79',
  },
  noticeDanger: {
    borderColor: '#7f1d1d',
    backgroundColor: '#2a1115',
  },
  noticeText: {
    color: '#dbe8ff',
    fontSize: 14,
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
    flex: 1,
    color: '#eef4ff',
    fontSize: 16,
    fontWeight: '700',
  },
  cardText: {
    color: '#d5e5ff',
    fontSize: 14,
    lineHeight: 20,
  },
  cardHint: {
    color: '#8ea4ca',
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    color: '#04111f',
    backgroundColor: '#7dd3fc',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  badgeMuted: {
    color: '#7dd3fc',
    backgroundColor: '#0d2844',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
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
    color: '#dff6ff',
    backgroundColor: '#12314f',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    fontSize: 12,
    overflow: 'hidden',
  },
  chipMuted: {
    color: '#6f88aa',
    backgroundColor: '#0c2138',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    fontSize: 12,
    overflow: 'hidden',
  },
  limitGrid: {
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
    gap: 6,
  },
  metricLabel: {
    color: '#8ea4ca',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metricValue: {
    color: '#eef4ff',
    fontSize: 18,
    fontWeight: '700',
  },
  empty: {
    color: '#8ea4ca',
    fontSize: 14,
  },
});
