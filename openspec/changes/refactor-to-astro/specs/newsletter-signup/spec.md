## Purpose

This capability defines how a visitor signs up for the newsletter, and how the API protects the mailing list from abuse.

## ADDED Requirements

### Requirement: Signup adds a contact
`POST /api/newsletter` with a JSON body `{ "email": "<address>" }` SHALL add the address one time to the Resend audience with `unsubscribed: false`. A success SHALL return status 200 with `ok: true` and the present welcome message.

#### Scenario: Correct address
- **WHEN** a unit test sends a correct address and the Resend stub returns a success
- **THEN** the response is `{ "ok": true, "message": "Welcome to the family! Check your inbox soon." }` and the stub received one request

### Requirement: Failures are not shown as a success
The API SHALL return `ok: false` when Resend returns an error or does not answer.

#### Scenario: Address already on the list
- **WHEN** the Resend stub returns status 409, or an error message that contains `already exists`
- **THEN** the response has status 200, `ok: false` and "You're already on the list! ❤️"

#### Scenario: Other error
- **WHEN** the Resend stub returns status 401, status 500 or a network error
- **THEN** the response has status 502, `ok: false` and "Could not sign you up at this time."

### Requirement: Input validation
The API SHALL reject incorrect input with a JSON body `{ ok: false, message }` before it calls Resend.

#### Scenario: Incorrect address
- **WHEN** the email is absent, empty or `not-an-email`
- **THEN** the status is 400, the message is `Invalid email address` and the stub received no request

#### Scenario: Incorrect request type
- **WHEN** the content type is not `application/json`
- **THEN** the status is 415 and the stub received no request

#### Scenario: Large body
- **WHEN** the body is larger than 1024 bytes
- **THEN** the status is 413 and the stub received no request

#### Scenario: Other method or path
- **WHEN** a client sends `GET /api/newsletter` or `GET /api/nope`
- **THEN** the status is 405 with `Allow: POST`, or 404, and both bodies are JSON

### Requirement: Rate limit
The API SHALL limit requests to 5 in 60 seconds for each IP address. The limit is approximate and applies in each Cloudflare location.

#### Scenario: Too many requests
- **WHEN** a client sends 7 requests in a few seconds to the local Worker, each with an incorrect address
- **THEN** the first 5 responses have status 400 and the last 2 have status 429 with `ok: false`

### Requirement: Private data stays private
The API SHALL NOT write an email address or a secret to a log or to an error response.

#### Scenario: Log check
- **WHEN** a unit test causes a Resend error and records the log
- **THEN** the log has the error name and status, and does not have the email address or the key

### Requirement: Signup form
The footer SHALL show the signup form. The form SHALL stop a second send while a request is in progress, and SHALL show the result to all visitors, also with a screen reader.

#### Scenario: Success
- **WHEN** a component test sends the form and the API stub returns `ok: true`
- **THEN** "You're in the club!" replaces the form, in an element with `role="status"`

#### Scenario: Failure
- **WHEN** the API stub returns `ok: false`, a status that is not 200, or a network error
- **THEN** the form stays, keeps the address and shows a message in an element with `role="alert"`

### Requirement: Tests do not send mail
Automated tests SHALL NOT send a request to Resend.

#### Scenario: Request to the real service
- **WHEN** code in a test calls `fetch` for a host that has no stub
- **THEN** the test fails
