# Nyay Mitra Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`, `phone`) and may only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. Users cannot assign themselves privileged roles (`role` must remain `'citizen'` or `'volunteer'`).
2. User history items (`/users/{userId}/history/{historyId}`) belong strictly to the parent `/users/{userId}` document (`exists()` check on create) and must carry `uid == request.auth.uid`.
3. FIR submissions (`/firSubmissions/{firId}`) belong strictly to `uid == request.auth.uid`. Once an FIR transitions to terminal status `'submitted'`, it cannot be mutated or deleted by the client.
4. Court triage cases (`/courtCases/{caseId}`) belong strictly to `uid == request.auth.uid`. Once marked `'heard'` (terminal state), they are locked from further modification.
5. Every `allow list` rule evaluates `resource.data.uid == request.auth.uid` (no blanket `isSignedIn()` reads).
6. All timestamps (`createdAt`, `updatedAt`) must match `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoof on User Profile**: Authenticated User A attempts to create `/users/userB` with `uid: "userB"`.
2. **Privilege Escalation on Profile**: User A creates `/users/userA` with `role: "admin"`.
3. **Shadow Field Injection**: User A updates `/users/userA` with extra ghost field `isVerified: true`.
4. **Unverified Email Write**: User A with `email_verified: false` attempts to write to `/firSubmissions/fir1`.
5. **PII Blanket Read**: User A attempts `get` on `/users/userB`.
6. **Scrape List Query**: User A runs an unfiltered `list` on `/firSubmissions` or `/courtCases` without `where('uid', '==', userA)`.
7. **ID Poisoning**: User A attempts to create `/firSubmissions/` with a 500-character invalid document ID containing `$` or `/`.
8. **Orphaned History Write**: User A attempts to create `/users/userA/history/h1` when `/users/userA` does not exist yet.
9. **Terminal State Bypass (FIR)**: User A attempts to update `/firSubmissions/fir1` after `status == 'submitted'` to alter `narrative`.
10. **Terminal State Bypass (CourtCase)**: User A attempts to update `/courtCases/c1` after `status == 'heard'`.
11. **Timestamp Forgery**: User A creates `/courtCases/c1` with a backdated `createdAt` instead of `request.time`.
12. **Array Resource Exhaustion**: User A creates `/users/userA/history/h1` with `sections` containing 50 elements or non-string entries.
