import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

import CryptoWalletDexApp from './apps/mobile/aether-wallet-dex/src/App';
import VpnApp from './apps/mobile/nebula-vpn/src/App';
import FinanceOpsApp from './apps/mobile/nebula-wallet/src/App';

type MobileSurface = 'crypto' | 'wallet' | 'vpn';

function resolveSurface(): MobileSurface | string {
  const value =
    process.env.EXPO_PUBLIC_NEBULA_MOBILE_SURFACE ??
    process.env.NEBULA_MOBILE_SURFACE ??
    process.env.NEBULA_APP_SURFACE ??
    'crypto';

  return value.trim().toLowerCase();
}

function UnsupportedSurface({ surface }: { surface: string }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>Nebula Mobile</Text>
        <Text style={styles.title}>Unsupported mobile surface</Text>
        <Text style={styles.body}>
          Set `EXPO_PUBLIC_NEBULA_MOBILE_SURFACE` to `crypto`, `wallet`, or `vpn`.
        </Text>
        <Text style={styles.body}>Current value: {surface}</Text>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const surface = resolveSurface();

  switch (surface) {
    case 'crypto':
      return <CryptoWalletDexApp />;
    case 'wallet':
      return <FinanceOpsApp />;
    case 'vpn':
      return <VpnApp />;
    default:
      return <UnsupportedSurface surface={surface} />;
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#08111f',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  eyebrow: {
    color: '#7dd3fc',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '800',
  },
  body: {
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 22,
  },
});
