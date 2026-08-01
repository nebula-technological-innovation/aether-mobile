# Nebula Mobile Clients

- `nebula-vpn`: React Native client for VPN usage and subscription visibility.
- `nebula-wallet`: React Native client for the internal finance ops surface covering subscriptions, revenue, and fulfillment.
- `aether-wallet-dex`: React Native client for the crypto wallet and DEX surface.

Both clients depend on the same API contracts from `services/mobile-api/contracts/mobile-api.openapi.yaml`.

Shared mobile runtime assets live under `apps/mobile/shared/`:

- `runtime.ts` - flavor-aware runtime configuration and catalog surface selection
- `flavors.generated.json` - JS-friendly copy of the flavor registry so the React Native layer sees the same feature gates as Android/iOS build config
- `../../mobile/scripts/android-gradle.sh` - Android Gradle wrapper that auto-picks JDK 17 and writes `android/local.properties` when an SDK is present

App-facing data now comes from the mobile API for:

- current and portfolio subscriptions
- app product catalog + plans
- feature entitlements and limits
- fulfillment/provisioning status
- usage and analytics
- crypto wallet portfolio, DEX routes, liquidity positions, and activity
