# Security Specification — SyncDesk

## 1. Data Invariants

1. **Private Ownership Isolation**: Every document under `/users/{userId}`, `/users/{userId}/records/{recordId}`, and `/users/{userId}/devices/{deviceId}` belongs strictly to `userId == request.auth.uid` and stores an immutable `ownerId` matching `request.auth.uid`.
2. **PII Protection**: `/users/{userId}` contains `email`, `displayName`, and optional `photoURL`. Collection listing (`allow list`) on `/users` is denied. Single-document reads are restricted strictly to the owning user.
3. **Verified Identity**: All writes require `request.auth != null` and `request.auth.token.email_verified == true`.
4. **Master Gate Parent Integrity**: Creating a `record` or `device` requires that the parent `/users/{userId}` profile document exists and is owned by `request.auth.uid`.
5. **Strict Schema & Bounds**: Unknown shadow fields are rejected via `hasAll` / `hasOnly` on create and `affectedKeys().hasOnly(...)` on action-based updates. Every string has an explicit length cap matching `firebase-blueprint.json`.
6. **Path ID Hardening**: All single-document path IDs (`userId`, `recordId`, `deviceId`) must match `^[a-zA-Z0-9_-]+$` and be `<= 128` characters.
7. **Temporal Integrity**: `createdAt` must equal `request.time` on create and is immutable on update. `updatedAt` (and `lastSeenAt` on device check-in) must equal `request.time`.
8. **Scoped Queries**: `allow list` on `records` and `devices` explicitly verifies `request.auth.uid == userId && resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Attack Payloads

1. **Unauthenticated read of user profile**: `GET /users/alice` with `auth = null` -> `PERMISSION_DENIED`.
2. **User enumeration (`list`)**: `LIST /users` as authenticated `alice` -> `PERMISSION_DENIED`.
3. **Cross-user record read**: `GET /users/alice/records/rec_1` as `bob` -> `PERMISSION_DENIED`.
4. **Cross-user query scraping**: `LIST /users/alice/records` as `bob` -> `PERMISSION_DENIED`.
5. **Owner spoofing on create**: `CREATE /users/alice/records/rec_2` as `alice` with `{ ownerId: "bob", ... }` -> `PERMISSION_DENIED`.
6. **Unverified email spoofing**: `CREATE /users/alice/records/rec_3` with `email_verified: false` -> `PERMISSION_DENIED`.
7. **Shadow field injection on create**: `CREATE /users/alice/records/rec_4` with extra field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
8. **Shadow field injection on update**: `UPDATE /users/alice/records/rec_1` with `{ pinned: true, role: "admin", updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
9. **Value poisoning on allowlisted key**: `UPDATE /users/alice/records/rec_1` with `{ pinned: "yes", updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
10. **Oversized content (Denial of Wallet)**: `CREATE /users/alice/records/rec_5` with `content.length = 12000` -> `PERMISSION_DENIED`.
11. **Forged client timestamp**: `CREATE /users/alice/records/rec_6` with `createdAt = Timestamp.fromMillis(0)` -> `PERMISSION_DENIED`.
12. **Path ID poisoning**: `CREATE /users/alice/records/bad$id!with*symbols` as `alice` -> `PERMISSION_DENIED`.
