# Firestore Security Specification

This specification defines the access control invariants, threat payloads, and test assertions for securing the Porsche Elite App State database.

## 1. Data Invariants

1. **User Ownership**: A user's application state can only be read, created, updated, or deleted by that specific authenticated user (`request.auth.uid == userId`).
2. **Schema Integrity**: The serialized state payload must contain valid required fields (e.g., `userId`, `updatedAt`).
3. **Identifier Poisoning Prevention**: User IDs and sub-resource document IDs must be alphanumeric and bound in size (<= 128 characters) to prevent "Denial of Wallet" and path injections.

## 2. The "Dirty Dozen" Payloads (Threat Vectors)

Here are the 12 payloads representing malicious writes designed to bypass security. Each of these MUST return `PERMISSION_DENIED`.

### Payload 1: Unauthenticated Read
An unauthenticated user attempts to read another user's state.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth = null`

### Payload 2: Read of Foreign Document
An authenticated user attempts to read another user's private state document.
* **Target Path**: `/users/victim_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`

### Payload 3: Create State with Spoofed User ID
An attacker attempts to write state under a victim's document path.
* **Target Path**: `/users/victim_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{ "userId": "attacker_uid", "updatedAt": "2026-07-17T00:00:00Z" }`

### Payload 4: Invalid Document ID (Injection Attack)
An attacker attempts to inject path traversal or malformed characters in the document ID path.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state..`
* **Request Context**: `auth.uid = "attacker_uid"`

### Payload 5: Extremely Large String Payload (Denial of Wallet)
An attacker sends a string field exceeding the size constraint to blow up Firestore storage.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{ "userId": "attacker_uid", "actionItemsJson": "<10MB of random text>", "updatedAt": "2026-07-17" }`

### Payload 6: Profile Creation for Foreign User
An attacker attempts to create a user profile for a different UID.
* **Target Path**: `/users/victim_uid`
* **Request Context**: `auth.uid = "attacker_uid"`

### Payload 7: Update Action with Wrong DataType
An attacker tries to update the state with an invalid type (e.g. `updatedAt` as a list).
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{ "userId": "attacker_uid", "updatedAt": ["not", "a", "string"] }`

### Payload 8: Shadow Field Injection
An attacker attempts to inject unregistered properties outside the strict schema.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{ "userId": "attacker_uid", "updatedAt": "2026-07-17", "malicious_admin_flag": true }`

### Payload 9: Empty Document Schema Write
Attempt to write a completely empty document without required properties.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{}`

### Payload 10: State Creation with Mismatched userId Field
Attacking the database by placing `userId` equal to someone else's, even though it is within the attacker's path.
* **Target Path**: `/users/attacker_uid/state/porsche_app_state`
* **Request Context**: `auth.uid = "attacker_uid"`
* **Payload**: `{ "userId": "victim_uid", "updatedAt": "2026-07-17" }`

### Payload 11: Write with Null Auth
Attacker attempts a create operation without any authentication context.
* **Target Path**: `/users/victim_uid/state/porsche_app_state`
* **Request Context**: `auth = null`

### Payload 12: Massive ID String
An attacker attempts to use a document ID that is over 500 characters long to overflow index resources.
* **Target Path**: `/users/very_long_id_exceeding_128_characters_...`
* **Request Context**: `auth.uid = "attacker_uid"`

## 3. The Test Runner Reference

These assertions simulate the tests to be run against the security rule interpreter.

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

describe('Firestore Security Rules', () => {
  let testEnv;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'porsche-elite-app',
      firestore: {
        rules: require('fs').readFileSync('firestore.rules', 'utf8')
      }
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  it('blocks unauthenticated read/write to state', async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(unauthedDb.doc('users/user_1/state/porsche_app_state').get());
    await assertFails(unauthedDb.doc('users/user_1/state/porsche_app_state').set({ userId: 'user_1' }));
  });

  it('blocks foreign reads and writes', async () => {
    const userDb = testEnv.authenticatedContext('attacker_uid').firestore();
    await assertFails(userDb.doc('users/victim_uid/state/porsche_app_state').get());
    await assertFails(userDb.doc('users/victim_uid/state/porsche_app_state').set({ userId: 'attacker_uid' }));
  });

  it('allows owner access with valid schema', async () => {
    const ownerDb = testEnv.authenticatedContext('owner_uid').firestore();
    await assertSucceeds(ownerDb.doc('users/owner_uid/state/porsche_app_state').set({
      userId: 'owner_uid',
      updatedAt: '2026-07-17T06:26:57Z',
      activeTab: 'roadmap'
    }));
  });
});
```
