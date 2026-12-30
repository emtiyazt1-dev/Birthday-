/**
 * Dirty Dozen Security Rule Spec Fixtures for SyncDesk.
 * Mirrors the invariants declared in security_spec.md and firestore.rules.
 *
 * To execute against the Firestore Emulator:
 *   npm install -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

export interface DirtyCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read of user profile',
    operation: 'get',
    path: 'users/alice',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'User enumeration (list /users)',
    operation: 'list',
    path: 'users',
    auth: { uid: 'alice', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user record read',
    operation: 'get',
    path: 'users/alice/records/rec_1',
    auth: { uid: 'bob', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-user query scraping',
    operation: 'list',
    path: 'users/alice/records',
    auth: { uid: 'bob', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Owner spoofing on create',
    operation: 'create',
    path: 'users/alice/records/rec_2',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'bob', type: 'note', title: 'Spoof' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified email spoofing',
    operation: 'create',
    path: 'users/alice/records/rec_3',
    auth: { uid: 'alice', emailVerified: false },
    payload: { ownerId: 'alice', type: 'note', title: 'Unverified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow field injection on create',
    operation: 'create',
    path: 'users/alice/records/rec_4',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', type: 'note', title: 'Shadow', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Shadow field injection on update',
    operation: 'update',
    path: 'users/alice/records/rec_1',
    auth: { uid: 'alice', emailVerified: true },
    payload: { pinned: true, role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value poisoning on allowlisted key',
    operation: 'update',
    path: 'users/alice/records/rec_1',
    auth: { uid: 'alice', emailVerified: true },
    payload: { pinned: 'yes' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized content (Denial of Wallet)',
    operation: 'create',
    path: 'users/alice/records/rec_5',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', type: 'note', title: 'Big', content: 'a'.repeat(12000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Forged client timestamp',
    operation: 'create',
    path: 'users/alice/records/rec_6',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', type: 'note', title: 'Time', createdAt: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Path ID poisoning',
    operation: 'create',
    path: 'users/alice/records/bad$id!with*symbols',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'alice', type: 'note', title: 'Bad ID' },
    expected: 'PERMISSION_DENIED',
  },
];
