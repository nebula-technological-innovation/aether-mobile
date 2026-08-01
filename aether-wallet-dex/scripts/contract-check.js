const fs = require('fs');

const apiFile = 'src/api.ts';
if (!fs.existsSync(apiFile)) {
  throw new Error(`Missing ${apiFile}`);
}

const content = fs.readFileSync(apiFile, 'utf8');
const requiredPaths = [
  '/mobile/v1/crypto/dashboard',
  '/mobile/v1/crypto/providers',
  '/mobile/v1/crypto/quote',
  '/mobile/v1/crypto/execute',
  '/mobile/v1/catalog',
  '/mobile/v1/entitlements',
  '/mobile/v1/fulfillment',
];

for (const requiredPath of requiredPaths) {
  if (!content.includes(requiredPath)) {
    throw new Error(`Aether Wallet DEX app is not wired to ${requiredPath}`);
  }
}

console.log('aether-wallet-dex contract check passed');
