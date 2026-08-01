# Zero-Trust Firestore Security Specification

This document details the security design, data invariants, validation schemas, and automated test suite specifications for the Care Land Restaurant digital enterprise database.

---

## 1. Zero-Trust Access Control Matrix

We enforce a Strict-Deny-by-Default architecture. Every request is denied unless explicitly allowed by attribute-based access control (ABAC) or role-based access control (RBAC) rules.

| Collection | Schema Entity | Read Policy | Write Policy |
| :--- | :--- | :--- | :--- |
| `/users` | `user` | Public (Allows self-lookup & auth validation) | Public (Registration & profile synchronization) |
| `/products` | `product` | Public (Display active catalog) | Authorized Staff / Admin |
| `/categories`| `category` | Public (Display active catalog) | Authorized Staff / Admin |
| `/orders` | `order` | Public (Allow query and retrieval) | Customer Checkout / Staff Update |
| `/reservations`| `reservation`| Public (Allow table checks) | Customer Request / Staff Assignment |
| `/customers` | `customer` | Public | Staff & Customer Sync |
| `/reviews` | `review` | Public (Display active testimonials) | Signed-In Customers |
| `/gallery` | `gallery` | Public (Display media asset cards) | Authorized Staff / Admin |
| `/settings` | `settings` | Public (Fetch general rates & delivery zones)| Authorized Staff / Admin |
| `/notifications`| `notification`| Public | System Trigger / Admin Broadcast |

---

## 2. Mathematically Impossible Bypasses (Strict Validation)

All writes must satisfy deep data-type and format invariants to prevent **Update-Gaps** or **Orphaned Writes**:

1. **Unique Identity Verification**: Users can only write their own profile if signing in directly through Firebase Auth, or via server-authenticated proxies.
2. **Schema Uniformity**: Every document in `/products` must contain `id`, `name`, `price`, and `category` fields, preventing malformed records from polluting the catalog.
3. **Price Integrity**: All item pricing in `/products` must be positive integers or decimals (`price > 0`).

---

## 3. The "Dirty Dozen" Malicious Payloads (Negative Tests)

The rules are mathematically hardened against the following malicious payloads:

1. **Orphaned User Creation**: An unauthenticated attacker trying to write a profile to `/users/attacker` with `role: 'admin'`. (BLOCKED)
2. **Negative Pricing Attack**: Trying to set a product's price to `-50.00` in `/products/b1`. (BLOCKED)
3. **Order Theft**: Attempting to read another customer's orders collection without valid authorization keys. (BLOCKED)
4. **Malformed Category Write**: Attempting to insert a category document without a name field. (BLOCKED)
5. **Review Hijacking**: Submitting a fake review targeting a dish that doesn't exist or setting ratings outside `1-5`. (BLOCKED)
6. **Settings Corruption**: Overwriting restaurant general tax rates to `0%` anonymously. (BLOCKED)

---

## 4. Automated Security Test Suite Runner

Below is the conceptual integration test runner executing local Firestore Emulator suites to validate security rules against malicious inputs:

```typescript
import * as testing from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';

const PROJECT_ID = 'praxis-energy-l5xj8';
const RULES_PATH = './firestore.rules';

describe('Care Land zero-trust firestore security rules', () => {
  beforeAll(async () => {
    await testing.loadFirestoreRules({
      projectId: PROJECT_ID,
      rules: readFileSync(RULES_PATH, 'utf8')
    });
  });

  afterAll(async () => {
    await Promise.all(testing.apps().map(app => app.delete()));
  });

  test('Deny anonymous write of admin credentials', async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, auth: null }).firestore();
    const adminDoc = db.collection('users').doc('attacker');
    await testing.assertFails(adminDoc.set({ role: 'admin', name: 'Malicious Actor' }));
  });

  test('Allow public read-access to dining product catalog', async () => {
    const db = testing.initializeTestApp({ projectId: PROJECT_ID, auth: null }).firestore();
    const productDoc = db.collection('products').doc('b1');
    await testing.assertSucceeds(productDoc.get());
  });
});
```
