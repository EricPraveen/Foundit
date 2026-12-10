# Rule-Based Potential Matches API Documentation

This document describes the REST APIs for CampusFind's rule-based potential matching workflow connecting `ACTIVE` Lost Reports and physically verified `AVAILABLE` Found Items.

---

## 1. Overview & Privacy Guarantees

- **Rule-Based Engine:** `RuleBasedMatchScorer` evaluates item category, normalized title overlap, description keywords, general/zone location similarity, date proximity, and internal identifying characteristics without any external AI or paid ML API.
- **Trigger & Deduplication:** Matches are persisted in `item_matches` (Flyway `V10__create_item_matches_table.sql`) with a `UNIQUE (lost_report_id, found_item_id)` constraint upon Lost Report creation/update, Security Officer physical handover confirmation, and student match reconciliation.
- **No Auto-Approval:** A potential match is strictly an informational suggestion and never automatically creates or approves an ownership claim.
- **Anti-IDOR & Safe Exposure:**
  - Students see **only** matches for Lost Reports they own (`404 Not Found` on cross-student access).
  - Match responses expose only safe Found Item attributes (`title`, `description`, `categoryId`, `categoryName`, `locationId`, `locationName`, `foundAt`, `availabilityStatus`) and safe general reason strings.
  - Finder identity, internal `foundItemId`, `specificLocation`, `officerNotes`, and privateLost Report `distinctiveFeatures` are never exposed in match responses or notifications.

---

## 2. Match Status Lifecycle (`MatchDisplayStatus`)

- `POTENTIAL_MATCH`: Initial rule-based match; eligible for claim while Found Item remains `AVAILABLE` (`canClaim: true`).
- `CLAIM_SUBMITTED`: Lost Report owner submitted an ownership claim (`PENDING`).
- `CLAIM_APPROVED`: Security Officer approved the owner's claim; item is reserved (`CLAIM_PENDING`) awaiting physical collection (not yet collected).
- `CLAIM_REJECTED`: Previous claim was rejected; owner may resubmit while item remains `AVAILABLE`.
- `ITEM_COLLECTED`: Security Officer confirmed physical collection (`COMPLETED` / `RETURNED`).

---

## 3. Endpoints (`/api/v1/matches`)

### 1. List My Potential Matches
- **Method:** `GET`
- **Path:** `/api/v1/matches`
- **Authorization:** Authenticated Student (`Bearer JWT`)
- **Query Parameters:**
  - `lostReportId` (optional UUID): Filter matches belonging to a specific Lost Report owned by the authenticated student (`404 Not Found` if not owner).
  - `page` (optional, default `0`), `size` (optional, default `20`, max `50`).
- **Response (`200 OK`):** Paginated `MatchResponse` ordered by `matchScore DESC, createdAt DESC`.

### 2. Get Potential Match Details
- **Method:** `GET`
- **Path:** `/api/v1/matches/{matchId}`
- **Authorization:** Authenticated Lost Report Owner (`404 Not Found` for non-owners)
- **Response (`200 OK`):** `MatchResponse`

### 3. Submit Ownership Claim Against a Match
- **Method:** `POST`
- **Path:** `/api/v1/matches/{matchId}/claims`
- **Content-Type:** `multipart/form-data`
- **Authorization:** Authenticated Lost Report Owner (`404 Not Found` if caller does not own `matchId`)
- **Parameters & Parts:**
  - `indexNumber` (string, required)
  - `ownershipDescription` (string, required, min 10 chars)
  - `studentIdCard` (file, required): JPEG, PNG, WebP, or PDF (max 5 MB)
  - `ownershipProof` (file, required): JPEG, PNG, WebP, or PDF (max 5 MB)
  - `additionalProof` (file, optional): JPEG, PNG, WebP, or PDF (max 5 MB)
- **Response (`201 Created`):** `ClaimResponse` (initial `status: PENDING`)
