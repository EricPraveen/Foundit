# Authentication & Access API Contract

Base path: `/api/v1/auth`

## 1. Register Account

- **Endpoint:** `POST /api/v1/auth/register`
- **Access:** Public
- **Institutional Rule:** Accepts only exact `@uom.lk` email addresses. Subdomains (`@eng.uom.lk`, `@student.uom.lk`) and lookalikes (`@uom.lk.example.com`, `@uom.lk.com`) are strictly rejected. Email verification is not required.
- **Role Assignment:** Automatically assigns `STUDENT` role. Privileged roles (`SECURITY_OFFICER`, `SUPER_ADMIN`) cannot be registered publicly.
- **Request Body:**
  ```json
  {
    "email": "student@uom.lk",
    "password": "SecurePassword123",
    "fullName": "Student Name"
  }
  ```
- **Responses:**
  - `201 Created`: `{"message": "Registration successful. You may now log in with your @uom.lk account."}`
  - `400 Bad Request`: Validation error or non-`@uom.lk` domain (`"Only University of Moratuwa email addresses (@uom.lk) are allowed."`).
  - `409 Conflict`: Email already registered.

## 2. Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Pre-conditions:** Email must match `@uom.lk` and account status must be `ACTIVE`. Email verification is not required.
- **Request Body:**
  ```json
  {
    "email": "student@uom.lk",
    "password": "SecurePassword123"
  }
  ```
- **Responses:**
  - `200 OK`:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "tokenType": "Bearer",
      "expiresIn": 86400,
      "user": {
        "id": "c1f7a0b3-982e-4cb2-8071-8b2c28a8d114",
        "email": "student@uom.lk",
        "fullName": "Student Name",
        "role": "STUDENT"
      }
    }
    ```
  - `400 Bad Request`: Non-`@uom.lk` domain.
  - `401 Unauthorized`: Invalid email or password.
  - `403 Forbidden`: Account suspended or deactivated.

## 3. Current User Profile

- **Endpoint:** `GET /api/v1/auth/me`
- **Access:** Authenticated (`Bearer <token>`)
- **Responses:**
  - `200 OK`: `{"id": "...", "email": "...", "fullName": "...", "role": "..."}`
  - `401 Unauthorized`: Missing or invalid JWT.

## 4. Role Authorization Rules

- Roles: `STUDENT`, `SECURITY_OFFICER`, `SUPER_ADMIN`
- Server-side enforcement with Spring Security `@PreAuthorize("hasRole('...')")`.
- `STUDENT` cannot access officer or admin endpoints.
- `SECURITY_OFFICER` can access officer-designated operations.
- `SUPER_ADMIN` can access administrative operations.
