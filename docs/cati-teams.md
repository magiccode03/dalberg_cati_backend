# CATI Teams API

This document describes the CATI Teams endpoints added to the backend.

Base path: `/api/cati`

Endpoints

- GET `/api/cati/teams`
  - Query params: `page`, `limit`, `search`
  - Returns paginated list of users/teams from `user` table.

- GET `/api/cati/create/teams/{id}`
  - Path param: `id` (user id)
  - Returns user record for given id.

- POST `/api/cati/create/teams`
  - Body: `{ name, username, password, role_id?, group? }`
  - Creates a user in `user` table. Password is hashed using bcrypt.

- PUT `/api/cati/update/teams/{id}`
  - Path param: `id`
  - Body: any of `{ name, username, password, role_id?, group? }`
  - Updates a user. If `password` provided, it will be hashed.

Database

- Table: `user` (existing in project). The endpoints read/write fields: `first_name` (name), `username`, `password`, `role_id`, `agency` (used for `group`).

Notes

- All endpoints are protected by the project's auth middleware; they expect a valid bearer token.
- Validation is applied via DTOs (`class-validator`).
- Swagger docs are available under `/api-docs` (generated from route JSDoc).
