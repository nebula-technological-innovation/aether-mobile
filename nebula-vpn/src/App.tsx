import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatFlagLabel, getMobileRuntimeConfig } from '../../shared/runtime';

import { fetchVpnDashboard, type VpnDashboard } from './api';

const runtime = getMobileRuntimeConfig('vpn');

function formatBytes(bytes: number) {
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(2)} GB`;
}

function formatCurrency(value?: number) {
  if (value === undefined || value === null) return 'n/a';
  return `$${value.toFixed(2)}`;
}

function usagePercent(used: number, limit: number) {
  if (!limit) return 0;
  return Math.min(100, Math.round((used / limit) * 100));
}

export default function App() {
  const [dashboard, setDashboard] = React.useState<VpnDashboard | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;

    async function load() {
      try {
        const next = await fetchVpnDashboard(runtime.demoToken);
        if (!active) return;
        setDashboard(next);
        setError(null);
      } catch (loadError) {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : 'Unable to load VPN dashboard');
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const currentPlan = dashboard?.currentSubscription;
  const relevantCatalog = dashboard?.catalog.products ?? [];
  const usage = dashboard?.usage;
  const progress = usage ? usagePercent(usage.total_bytes_used, usage.plan_bytes_limit) : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Nebula VPN</Text>
          <Text style={styles.title}>
            Usage, subscription state, fulfillment, and feature gates for the VPN app.
          </Text>
          <Text style={styles.heroText}>
            Flavor {runtime.flavor.displayName} · API {runtime.apiBaseUrl} · monthly message limit{' '}
            {runtime.flavor.freeTier.monthlyMessageLimit}
          </Text>
        </View>

        {error ? (
          <View style={[styles.panel, styles.panelDanger]}>
            <Text style={styles.panelText}>{error}</Text>
          </View>
        ) : null}

        {usage ? (
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>Usage meter</Text>
            <Text style={styles.panelText}>
              {formatBytes(usage.total_bytes_used)} used of {formatBytes(usage.plan_bytes_limit)}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressLabel}>{progress}% of plan allowance used</Text>
          </View>
        ) : null}

        {currentPlan ? (
          <View style={styles.panel}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Current VPN subscription</Text>
              <Text style={styles.badge}>{currentPlan.status.toUpperCase()}</Text>
            </View>
            <Text style={styles.panelText}>{currentPlan.plan_name ?? currentPlan.plan_code}</Text>
            <Text style={styles.panelText}>
              {formatCurrency(currentPlan.monthly_price_usd)}/
              {currentPlan.billing_interval ?? 'month'} · renews{' '}
              {new Date(currentPlan.renewal_date).toLocaleDateString()}
            </Text>
          </View>
        ) : null}

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>VPN entitlements</Text>
          <View style={styles.chipRow}>
            {Object.entries(dashboard?.entitlements.feature_flags ?? {}).map(
              ([feature, enabled]) => (
                <Text key={feature} style={enabled ? styles.chip : styles.chipMuted}>
                  {formatFlagLabel(feature)} {enabled ? 'On' : 'Off'}
                </Text>
              ),
            )}
          </View>
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Plans and products</Text>
          {relevantCatalog.map((product) => (
            <View key={product.product_code} style={styles.catalogCard}>
              <Text style={styles.catalogTitle}>{product.product_name}</Text>
              <Text style={styles.panelText}>{product.description}</Text>
              {product.plans.map((plan) => (
                <View key={plan.plan_code} style={styles.planRow}>
                  <Text style={styles.planName}>{plan.plan_name}</Text>
                  <Text style={styles.planPrice}>{formatCurrency(plan.monthly_price_usd)}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Fulfillment state</Text>
          {dashboard?.fulfillment.items.map((item) => (
            <View key={item.fulfillment_id} style={styles.fulfillmentRow}>
              <View style={styles.fulfillmentCopy}>
                <Text style={styles.planName}>{item.title}</Text>
                <Text style={styles.fulfillmentNote}>{item.notes ?? 'No additional notes'}</Text>
              </View>
              <Text style={styles.badgeMuted}>{item.status.toUpperCase()}</Text>
            </View>
          ))}
        </View>

        <View style={styles.panel}>
          <Text style={styles.sectionTitle}>Flavor-managed features</Text>
          <View style={styles.chipRow}>
            {Object.entries(runtime.flavor.features).map(([feature, enabled]) => (
              <Text key={feature} style={enabled ? styles.chip : styles.chipMuted}>
                {formatFlagLabel(feature)} {enabled ? 'On' : 'Off'}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#061019',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  hero: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: '#0a1925',
    borderWidth: 1,
    borderColor: '#1b364b',
    gap: 8,
  },
  eyebrow: {
    color: '#67e8f9',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    color: '#f4fbff',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  heroText: {
    color: '#9cb6ca',
    fontSize: 14,
    lineHeight: 20,
  },
  panel: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#0b1722',
    borderWidth: 1,
    borderColor: '#173047',
    gap: 12,
  },
  panelDanger: {
    borderColor: '#7f1d1d',
    backgroundColor: '#2c1417',
  },
  panelText: {
    color: '#d7e5f2',
    fontSize: 14,
    lineHeight: 20,
  },
  sectionTitle: {
    color: '#eff8ff',
    fontSize: 18,
    fontWeight: '700',
  },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#0f2436',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#67e8f9',
  },
  progressLabel: {
    color: '#8ba6bb',
    fontSize: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    color: '#041018',
    backgroundColor: '#67e8f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  badgeMuted: {
    color: '#7fd8e4',
    backgroundColor: '#123040',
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
    color: '#ddfbff',
    backgroundColor: '#12303f',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    fontSize: 12,
    overflow: 'hidden',
  },
  chipMuted: {
    color: '#6e8da0',
    backgroundColor: '#0d2230',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    fontSize: 12,
    overflow: 'hidden',
  },
  catalogCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#08131d',
    borderWidth: 1,
    borderColor: '#173047',
    gap: 8,
  },
  catalogTitle: {
    color: '#eff8ff',
    fontSize: 16,
    fontWeight: '700',
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  planName: {
    flex: 1,
    color: '#dceaf7',
    fontSize: 14,
    fontWeight: '600',
  },
  planPrice: {
    color: '#eff8ff',
    fontSize: 14,
    fontWeight: '700',
  },
  fulfillmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 4,
  },
  fulfillmentCopy: {
    flex: 1,
    gap: 4,
  },
  fulfillmentNote: {
    color: '#8ba6bb',
    fontSize: 13,
    lineHeight: 18,
  },
});
