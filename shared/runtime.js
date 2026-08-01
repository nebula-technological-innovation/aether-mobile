const generated = require('./flavors.generated.json');
function resolveEnvValue(key) {
  if (typeof process === 'undefined' || !process.env) {
    return undefined;
  }
  return process.env[key];
}
function resolvePublicEnvValue(key) {
  return resolveEnvValue(`EXPO_PUBLIC_${key}`) ?? resolveEnvValue(key);
}
function isExampleHost(value) {
  return Boolean(value && value.includes('.example.com'));
}
function resolveFlavor(flavorId) {
  const selected = flavorId ?? resolveEnvValue('NEBULA_APP_FLAVOR') ?? 'nebula-core';
  return generated.flavors.find((flavor) => flavor.id === selected) ?? generated.flavors[0];
}
export function getMobileRuntimeConfig(surface) {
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
export function formatFlagLabel(flag) {
  return flag
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
