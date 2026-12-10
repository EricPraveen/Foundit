# CampusFind (Foundit) — Postman API Collection & Test Suite

This directory contains the official Postman API collection and environment files for testing and verifying the **CampusFind (Foundit)** Spring Boot REST backend.

---

## 1. Overview & Contents

The API collection covers **100% of implemented controller routes** across the entire modular monolith architecture.

| File | Description | Schema / Format |
|---|---|---|
| [`CampusFind.postman_collection.json`](file:///Users/ericpraveen/Desktop/Foundit/postman/CampusFind.postman_collection.json) | Complete collection of **80 API requests** organized into **14 feature groups** | Postman Collection v2.1.0 |
| [`CampusFind.postman_environment.json`](file:///Users/ericpraveen/Desktop/Foundit/postman/CampusFind.postman_environment.json) | Environment variable definitions with local defaults and pre-seeded database UUIDs | Postman Environment |
| [`README.md`](file:///Users/ericpraveen/Desktop/Foundit/postman/README.md) | Import instructions, authentication flow, prerequisites, and test walkthrough | Markdown Documentation |

### Feature Groups Summary

1. **`1. Authentication & Identity`** (9 requests): Student registration, email verification, resend verification, role-specific logins (Student, Officer, Admin), current user profile (`/me`), and role-gated smoke tests.
2. **`2. User Profile`** (2 requests): View and update authenticated user's profile details.
3. **`3. Security Office`** (1 request): Public endpoint to retrieve Central Security Office location, operating hours, and contact details.
4. **`4. Categories`** (1 request): Public catalog of active item categories (Electronics, Wallets, IDs, etc.).
5. **`5. Campus Locations`** (1 request): Public list of active campus buildings and landmarks.
6. **`6. Found Items`** (8 requests): Public search/filter, item details, student reporting, student listing, updates, image uploads, image deletion, and report cancellation.
7. **`7. Lost Reports`** (8 requests): Private lost report lifecycle (create, search own, view by ID, update, image upload, image deletion, mark resolved, cancel).
8. **`8. Ownership Claims`** (5 requests): Submit claim with multipart private evidence, view my claims, claim details, download private evidence file, and cancel claim.
9. **`9. Physical Collection & Return`** (3 requests): Officer physical counter collection confirmation, retrieve collection record by claim ID, and retrieve collection record by found item ID.
10. **`10. Reputation Ledger`** (2 requests): View student reputation balance/rank and immutable point transaction history.
11. **`11. Notifications`** (4 requests): List user notifications, unread count badge, mark single notification as read, and mark all as read.
12. **`12. Security Officer Operations`** (16 requests): Officer dashboard metrics, inventory management, pending/overdue handovers, confirm physical handover deposit, handover history, claim review with sensitive evidence access, claim approval/rejection, lost report investigation, audit history, and officer-level resolution/cancellation.
13. **`13. Super Admin Governance`** (18 requests): User management (list, view, suspend/activate, promote/demote), officer provisioning, security office updates, category CRUD & toggle, location CRUD & toggle, reputation rule point configuration, and system config inspection.
14. **`14. Audit Trail`** (2 requests): Centralized administrative security audit log querying with multi-criteria filtering and detailed audit log inspection.

---

## 2. Quick Start & Import Instructions

### Step 1: Import into Postman
1. Open the Postman Desktop App (or Postman Web).
2. Click **Import** (top left).
3. Drag and drop both JSON files:
   - `postman/CampusFind.postman_collection.json`
   - `postman/CampusFind.postman_environment.json`
4. Confirm import. You will see the **CampusFind (Foundit) API** collection and the **CampusFind Environment (Local)** environment.

### Step 2: Select Environment
In the top-right corner of Postman, switch the active environment dropdown to **`CampusFind Environment (Local)`**.

---

## 3. Environment Variables & Seed Data Reference

The environment comes pre-configured with local defaults and default UUIDs from Flyway migrations (`V3__reference_data.sql` and `V7__reputation_initial_data.sql`):

| Variable Name | Default / Seed Value | Description |
|---|---|---|
| `baseUrl` | `http://localhost:8080` | Root URL of running Spring Boot backend |
| `accessToken` | *(auto-populated)* | Active JWT Bearer token used for authenticated requests |
| `studentToken` | *(auto-populated)* | Saved JWT for Student role |
| `officerToken` | *(auto-populated)* | Saved JWT for Security Officer role |
| `adminToken` | *(auto-populated)* | Saved JWT for Super Admin role |
| `studentEmail` | `student.test@uom.lk` | Student email for testing |
| `studentPassword` | `Password123!` | Student test password |
| `studentFullName` | `Kasun Perera` | Student full name for registration |
| `officerEmail` | `officer@uom.lk` | Security Officer email |
| `officerPassword` | `Password123!` | Security Officer password |
| `adminEmail` | `admin@uom.lk` | Super Admin email |
| `adminPassword` | `Password123!` | Super Admin password |
| `officeId` | `a0000000-0000-0000-0000-000000000001` | Pre-seeded Central Security Office UUID |
| `categoryId` | `b0000000-0000-0000-0000-000000000001` | Pre-seeded Category UUID (Electronics) |
| `locationId` | `c0000000-0000-0000-0000-000000000001` | Pre-seeded Location UUID (Central Library) |
| `reputationRuleId` | `d0000000-0000-0000-0000-000000000001` | Pre-seeded Reputation Rule UUID (`FOUND_ITEM_RETURNED`) |
| `emailVerificationToken`| `e2e-token-uuid-placeholder` | Verification token from email / database |
| `foundItemId` | *(auto-captured)* | UUID of reported found item |
| `foundItemImageId` | *(auto-captured)* | UUID of uploaded found item image |
| `lostReportId` | *(auto-captured)* | UUID of created lost report |
| `lostReportImageId` | *(auto-captured)* | UUID of uploaded lost report image |
| `claimId` | *(auto-captured)* | UUID of submitted claim |
| `evidenceId` | *(auto-captured)* | UUID of claim evidence attachment |
| `collectionId` | *(auto-captured)* | UUID of confirmed physical collection |
| `notificationId` | *(auto-captured)* | UUID of target user notification |
| `userId` | *(auto-captured)* | UUID of targeted user in admin operations |
| `auditLogId` | *(auto-captured)* | UUID of target audit log entry |

---

## 4. Authentication Architecture & Token Handling

1. **Collection-Level Bearer Auth**:  
   The collection specifies Bearer authentication referencing `{{accessToken}}`. All protected endpoints inherit this header automatically.
2. **Public Endpoints**:  
   Public routes (registration, login, category listing, public found items, security office details) are explicitly tagged with `"auth": { "type": "noauth" }` to prevent sending obsolete or unneeded credentials.
3. **Automated Token Capture**:  
   Executing any of the login requests runs a Postman Test script that extracts `accessToken` from the response JSON and automatically saves it to both collection variables and active environment variables:
   - **`POST /api/v1/auth/login` (Student)** &rarr; saves `accessToken` & `studentToken`.
   - **`POST /api/v1/auth/login` (Officer)** &rarr; saves `accessToken` & `officerToken`.
   - **`POST /api/v1/auth/login` (Admin)** &rarr; saves `accessToken` & `adminToken`.
4. **Role Switching**:  
   To test different permission levels, simply execute the login request corresponding to the desired persona. The active `{{accessToken}}` will immediately switch to that persona for subsequent requests.

---

## 5. Prerequisites & Backend Setup

Before running tests, ensure the backend environment meets the following conditions:

### 1. Database Availability & Migrations
- PostgreSQL database is running (e.g. `localhost:5432/foundit`).
- Flyway migrations `V1__init_schema.sql` through `V9__baseline_audit_and_constraints.sql` have executed successfully on startup.
- Pre-seeded records exist for Security Office, Categories, Campus Locations, and Reputation Rules.

### 2. User Accounts
- **Super Admin**: Ensure a user with role `SUPER_ADMIN` exists (e.g., `admin@uom.lk`).
- **Security Officer**: Ensure a user with role `SECURITY_OFFICER` exists (e.g., `officer@uom.lk`).
- **Student**: You can register a new student using `Register Student`, verify them, and log in.

### 3. Email Verification
In local development, email verification links or tokens are printed to application logs (or inspectable in table `email_verification_tokens`). Copy the generated token string into the `emailVerificationToken` environment variable before executing `Verify Email`.

### 4. Storage Configuration
The backend supports local storage (`app.storage.type=local`) or Supabase storage (`supabase`). For local storage, uploads are written under the local storage path configured in `application.yml`. Ensure the application has write permissions to that directory.

---

## 6. Multipart Form-Data Upload Guidance

The collection includes full support for multipart uploads:

### 1. Item Photos (`POST /api/v1/found-items/{{foundItemId}}/images` and `POST /api/v1/lost-reports/{{lostReportId}}/images`)
- **Key**: `file` (type: `File`).
- **Instructions**: Under the **Body** tab in Postman, select a real image file (JPEG, PNG, or WebP &le; 5MB) from your local file system before sending.
- **Postman Runner Note**: If running via Newman or Postman Collection Runner without selected files, the test script allows `400 Bad Request` or `201 Created` gracefully.

### 2. Claim Ownership & Student ID Evidence (`POST /api/v1/found-items/{{foundItemId}}/claims`)
- **Parameters**:
  - `indexNumber` (Text): e.g., `210045X`
  - `ownershipDescription` (Text): e.g., `Space grey 14-inch laptop with stickers...`
  - `studentIdCard` (File): Student ID card image (sensitive, officer-restricted).
  - `ownershipProof` (File): Purchase invoice, receipt, or matching device photo.
  - `additionalProof` (File, Optional): Any supporting documentation.
- **Instructions**: Select actual image or PDF files for `studentIdCard` and `ownershipProof` in the **Body** tab before sending.

---

## 7. Recommended End-to-End Test Workflow

Follow this sequence to test a complete item lifecycle from reporting to collection and reputation reward:

```
[Student Reports Found Item]
             │
             ▼
[Officer Confirms Handover Deposit]
             │
             ▼
[Claimant Browses & Submits Claim]
             │
             ▼
[Officer Inspects Evidence & Approves]
             │
             ▼
[Physical Collection at Security Office]
             │
             ▼
[Reputation Awarded (+20 pts) & Audit Log Recorded]
```

### Step-by-Step Execution

1. **Verify Master Reference Data**:
   - Run `GET /api/v1/categories` &rarr; verifies active categories.
   - Run `GET /api/v1/locations` &rarr; verifies active campus locations.
   - Run `GET /api/v1/security-office` &rarr; verifies Central Security Office.
2. **Authenticate as Student**:
   - Run `POST /api/v1/auth/login` (Student) &rarr; captures `accessToken`.
   - Run `GET /api/v1/users/me` &rarr; verifies student profile.
3. **Report Found Item**:
   - Run `POST /api/v1/found-items` &rarr; creates item in `PENDING_HANDOVER` status; auto-captures `foundItemId`.
   - *(Optional)* Run `POST /api/v1/found-items/{{foundItemId}}/images` &rarr; attaches image.
4. **Officer Handover Confirmation**:
   - Run `POST /api/v1/auth/login` (Officer) &rarr; switches `accessToken` to Officer.
   - Run `GET /api/v1/officer/found-items/pending-handover` &rarr; verifies item appears in handover queue.
   - Run `POST /api/v1/officer/found-items/{{foundItemId}}/confirm-handover` &rarr; item status transitions to `AVAILABLE`; location changes to Central Security Office.
5. **Student Claim Submission**:
   - Run `POST /api/v1/auth/login` (Student) &rarr; switches `accessToken` to Student.
   - Run `POST /api/v1/found-items/{{foundItemId}}/claims` &rarr; submits claim; status `PENDING`; auto-captures `claimId`.
6. **Officer Claim Review & Approval**:
   - Run `POST /api/v1/auth/login` (Officer) &rarr; switches `accessToken` to Officer.
   - Run `GET /api/v1/officer/claims/{{claimId}}` &rarr; inspects claim details.
   - Run `POST /api/v1/officer/claims/{{claimId}}/approve` &rarr; approves claim; item status transitions to `CLAIM_APPROVED` (reserved).
7. **Physical Counter Collection**:
   - Run `POST /api/v1/officer/claims/{{claimId}}/confirm-collection` &rarr; item status transitions to `RETURNED`; collection record created; reputation points awarded to finder.
   - Run `GET /api/v1/officer/claims/{{claimId}}/collection` &rarr; verifies collection record.
8. **Reputation & Notification Verification**:
   - Run `POST /api/v1/auth/login` (Student) &rarr; switches `accessToken` back to Finder Student.
   - Run `GET /api/v1/users/me/reputation` &rarr; confirms +20 points awarded.
   - Run `GET /api/v1/notifications` &rarr; confirms real-time notification received.
9. **Super Admin & Audit Trail Verification**:
   - Run `POST /api/v1/auth/login` (Admin) &rarr; switches `accessToken` to Admin.
   - Run `GET /api/v1/admin/audit-logs` &rarr; searches centralized audit logs for events (`CLAIM_APPROVED`, `COLLECTION_CONFIRMED`, etc.).
   - Run `GET /api/v1/admin/system-config` &rarr; inspects system policies and operational parameters.

---

## 8. State-Dependent Requests & Constraints Matrix

Certain endpoints enforce strict domain lifecycle rules and will return `400 Bad Request` or `409 Conflict` if called out of order:

| Endpoint | Required Role | Required Precondition / Lifecycle State |
|---|---|---|
| `POST /officer/found-items/{id}/confirm-handover` | `SECURITY_OFFICER` | Item must be in `PENDING_HANDOVER` state. |
| `POST /found-items/{id}/cancel` | `STUDENT` (Owner) | Item must be in `PENDING_HANDOVER` state (cannot cancel after office receipt). |
| `POST /found-items/{itemId}/claims` | `STUDENT` | Item must be in `AVAILABLE` state (handover already confirmed). Cannot claim own reported item. |
| `POST /claims/{claimId}/cancel` | `STUDENT` (Claimant) | Claim must be in `PENDING` state (cannot cancel once decided). |
| `POST /officer/claims/{id}/approve` | `SECURITY_OFFICER` | Claim must be `PENDING`; item must not be already collected or disposed. |
| `POST /officer/claims/{id}/reject` | `SECURITY_OFFICER` | Claim must be `PENDING`. |
| `POST /officer/claims/{id}/confirm-collection` | `SECURITY_OFFICER` | Claim must be in `APPROVED` state. |
| `GET /officer/claims/{id}/evidence/{evidenceId}` | `SECURITY_OFFICER` | Restricted to Security Officers for claimant privacy. |
| `GET /claims/{id}/evidence/{evidenceId}` | `STUDENT` (Owner) | Claimant may only download their own submitted evidence. |
| `POST /lost-reports/{id}/resolve` | `STUDENT` (Owner) | Lost report must be currently `ACTIVE`. |
| `POST /officer/lost-reports/{id}/resolve` | `SECURITY_OFFICER` | Lost report must be currently `ACTIVE`. |
