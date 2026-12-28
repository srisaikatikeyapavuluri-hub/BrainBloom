# Security Specification — BrightClass Student Portal

## 1. Data Invariants
1. A `/students/{studentId}` document can only be read, created, updated, or deleted by its exact authenticated owner (`request.auth.uid == studentId`). Listing `/students` is strictly denied to prevent PII enumeration.
2. `email` is PII and must strictly match `request.auth.token.email` (case-insensitive) on creation, and is immutable on update.
3. `uid` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. `institutionType == 'school'` requires `schoolClass` in `['Class 6'..'Class 10']` and forbids `intermediateYear` and `intermediateGroup`.
5. `institutionType == 'intermediate'` requires `intermediateYear` in `['First Year', 'Second Year']` and `intermediateGroup` in `['MPC', 'BiPC']`, and forbids `schoolClass`.
6. No `password` or unexpected shadow fields may ever be stored in Firestore.
7. `/students/{studentId}/subjectProgress/{subjectId}` requires the parent `/students/{studentId}` document to exist (Master Gate), enforces `ownerId == request.auth.uid`, bounds `completedChapters` between `0` and `totalChapters`, and enforces `ownerId` matching in `allow list`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-user profile read**: User B requests `get /students/userA` -> DENIED.
2. **Collection scraping**: User B requests `list /students` -> DENIED.
3. **Identity spoofing**: User A creates `/students/userA` with `uid: "userB"` -> DENIED.
4. **Email spoofing**: User A creates `/students/userA` with `email: "victim@school.edu"` -> DENIED.
5. **Shadow field / password leak**: User A creates `/students/userA` with `password: "secret123"` or `isAdmin: true` -> DENIED (`hasOnly`).
6. **Client timestamp forgery**: User A creates `/students/userA` with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED (`request.time`).
7. **Immutable field hijack**: User A updates `/students/userA` changing `uid`, `email`, or `createdAt` -> DENIED.
8. **Invalid enum poisoning**: User A sets `board: "UNKNOWN"` or `schoolClass: "Class 12"` -> DENIED.
9. **Mixed-track state corruption**: User A sets `institutionType: "school"` alongside `intermediateGroup: "MPC"` -> DENIED.
10. **Denial-of-wallet string bomb**: User A sets `institutionName` to a 5,000-character string or `studentId` with invalid characters -> DENIED.
11. **Orphaned subcollection write**: User A writes `/students/userA/subjectProgress/math-9` without existing parent `/students/userA` -> DENIED.
12. **Out-of-bounds progress**: User A sets `completedChapters: 999` with `totalChapters: 10` or `studyGoal` > 200 chars -> DENIED.
