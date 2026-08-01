# Aether Wallet DEX Mobile App

Standalone React Native client for a multi-chain crypto wallet and DEX surface.

## Ecosystem Integration

- Shares the mobile API contract at `../../../services/mobile-api/contracts/mobile-api.openapi.yaml`
- Uses `scripts/contract-check.js` to validate local client assumptions against the shared contract
- Reads the canonical plan metadata from `../../../products/app-catalog.json`
- Shows live provider readiness plus a live Solana quote rail when Jupiter is reachable
- Provides a submission rail for request IDs and externally signed transactions, then posts them to `/mobile/v1/crypto/execute`
- Leaves signing and final transaction broadcast to an external wallet SDK, hardware wallet, or signer rather than storing private keys in the app
- Explicitly documents that signing happens outside the app/runtime until a real wallet SDK is wired in

## Local Checks

```bash
npm install
node scripts/contract-check.js
```
