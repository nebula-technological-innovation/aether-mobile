const fs = require('fs');

const apiFile = 'src/api.ts';
if (!fs.existsSync(apiFile)) {
  throw new Error(`Missing ${apiFile}`);
}

const content = fs.readFileSync(apiFile, 'utf8');
const requiredPaths = [
  '/mobile/v1/usage',
  '/mobile/v1/subscriptions',
  '/mobile/v1/catalog',
  '/mobile/v1/entitlements',
  '/mobile/v1/fulfillment',
];

for (const requiredPath of requiredPaths) {
  if (!content.includes(requiredPath)) {
    throw new Error(`VPN app is not wired to ${requiredPath}`);
  }
}

console.log('nebula-vpn contract check passed');
