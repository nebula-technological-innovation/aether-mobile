# Nebula Wallet Mobile App

Standalone React Native client for wallet visibility, revenue telemetry, and customer-facing account views.

## Ecosystem Integration

- Shares the mobile API contract at `../../../services/mobile-api/contracts/mobile-api.openapi.yaml`
- Uses `scripts/contract-check.js` to validate local client assumptions against the shared contract
- Remains deployable as an individual app repo while participating in the wider Nebula mobile platform

## Local Checks

```bash
npm install
node scripts/contract-check.js
```
