const fs = require('fs');

const apiFile = 'src/api.ts';
if (!fs.existsSync(apiFile)) {
  throw new Error(`Missing ${apiFile}`);
}

const content = fs.readFileSync(apiFile, 'utf8');
const requiredPaths = [
  '/mobile/v1/subscription',
  '/mobile/v1/subscriptions',
  '/mobile/v1/catalog',
  '/mobile/v1/entitlements',
  '/mobile/v1/fulfillment',
  '/mobile/v1/analytics',
];

for (const requiredPath of requiredPaths) {
  if (!content.includes(requiredPath)) {
    throw new Error(`Wallet app is not wired to ${requiredPath}`);
  }
}

console.log('nebula-wallet contract check passed');
