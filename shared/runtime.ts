type FeatureFlags = Record<string, boolean>;

type FlavorDefinition = {
  id: string;
  displayName: string;
  env: {
    apiBaseUrl: string;
    authBaseUrl: string;
  };
  features: FeatureFlags;
  freeTier: {
    adsEnabled: boolean;
    subscriptionRequired: boolean;
    monthlyMessageLimit: number;
  };
};

const generated = require('./flavors.generated.json') as { flavors: FlavorDefinition[] };

export type MobileSurface = 'wallet' | 'vpn' | 'crypto';

function resolveEnvValue(key: string): string | undefined {
  if (typeof process === 'undefined' || !process.env) {
    return undefined;
  }
  return process.env[key];
}

function resolvePublicEnvValue(key: string): string | undefined {
  return resolveEnvValue(`EXPO_PUBLIC_${key}`) ?? resolveEnvValue(key);
}

function isExampleHost(value?: string): boolean {
  return Boolean(value && value.includes('.example.com'));
}

function resolveFlavor(flavorId?: string): FlavorDefinition {
  const selected = flavorId ?? resolveEnvValue('NEBULA_APP_FLAVOR') ?? 'nebula-core';
  return generated.flavors.find((flavor) => flavor.id === selected) ?? generated.flavors[0];
}

export function getMobileRuntimeConfig(surface: MobileSurface) {
  const flavor = resolveFlavor();
  const configuredApiBase =
    resolvePublicEnvValue('NEBULA_MOBILE_API_BASE') ?? flavor.env.apiBaseUrl;
  const apiBaseUrl = isExampleHost(configuredApiBase)
    ? 'http://127.0.0.1:8011'
    : (configuredApiBase ?? 'http://127.0.0.1:8011');
  const demoToken = resolvePublicEnvValue('NEBULA_MOBILE_DEMO_TOKEN');

  return {
    flavor,
    surface,
    catalogSurface: surface,
    apiBaseUrl,
    demoToken,
  };
}

export function formatFlagLabel(flag: string) {
  return flag
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
