# Learning Progress

## Project

**Fleet Operations & Telematics Platform**

Learning style: implementation-first. Work in functional increments; explain concepts when they become relevant; avoid discussing routine endpoints one by one.

## Current status

- [x] Domain selected: Fleet Operations & Telematics
- [x] Product direction defined: multi-tenant fleet management and telematics
- [x] High-level technology direction selected
- [x] Learning approach agreed: build first; theory when needed
- [x] NestJS application scaffold created in `apps/fleet-service`
- [x] Vehicles API implemented with validation, Swagger, and PostgreSQL persistence
- [x] Docker fundamentals and Docker Compose configuration practiced
- [x] PostgreSQL configured in Docker Compose with persistent named volume
- [x] NestJS configuration loaded from environment variables
- [x] TypeORM connected to PostgreSQL; CLI DataSource and migration scripts configured
- [x] Vehicles entity, migration, repository service, and API manually verified
- [x] DriversModule implemented with DTOs, Entity, Repository service, Controller, and migration
- [x] Driver license expiry modeled as date-only (`YYYY-MM-DD` / PostgreSQL `DATE`)
- [x] Driver license expiry column rename and type-conversion migrations added
- [x] Drivers Swagger metadata and input validation improved
- [x] Vehicle Assignment Entity and migration implemented with two partial unique indexes and foreign keys
- [x] Assign and unassign workflows implemented with transactions and pessimistic row locks
- [x] Driver and vehicle deactivation synchronized with assignment operations
- [x] Centralized database exception filter added for selected PostgreSQL SQLSTATE codes
- [x] Assignment workflow manually verified against PostgreSQL
- [x] Assignment history and current-assignment read APIs implemented with filters and pagination
- [x] UUID validation added to assignment route parameters
- [x] PostgreSQL `23505` mapped by exact unique constraint/index name to domain-specific error codes

## Current milestone

### Milestone 03 — Trip Management

Milestone 02 — Driver & Vehicle Assignment is complete. Concurrency behavior for assign, unassign, and deactivate was reviewed. We chose not to add extra transactions or pessimistic locks to activate/deactivate operations: simple update semantics are sufficient for the current project requirements. Revisit only if a concrete business requirement calls for serialized state transitions.

Trip Management requirements agreed so far:

- Support both scheduled trips (created in `planned`) and immediate trips (created directly in `in_progress`).
- A scheduled trip requires `plannedStartAt`; an immediate trip may omit it. Planned time is informational and does not prevent an early start.
- A Trip belongs to exactly one VehicleAssignment; Driver and Vehicle are derived through that assignment.
- Trip creation and start workflows lock only the related `VehicleAssignment` row with `pessimistic_write`; they do not lock Driver or Vehicle rows. The Assignment lock serializes Trip creation/start with unassignment and with other Trip starts for the same Assignment. Driver/Vehicle eligibility is checked inside the transaction; existing deactivation guards prevent deactivating a Driver or Vehicle while an active Assignment exists.
- One Assignment may have many Trips, including multiple planned Trips, but at most one in-progress Trip at a time.
- Lifecycle: `planned → in_progress → completed`; `planned → cancelled`. Completed and cancelled are terminal.
- An Assignment cannot be unassigned while it has a planned or in-progress Trip. Planned Trips must be cancelled and in-progress Trips completed first.
- Starting a Trip requires an active Assignment, active Driver and Vehicle, and Vehicle status `assigned`.
- Odometer readings are entered manually for now. `Vehicle.currentOdometer` is the source of truth for the latest known mileage; it is nullable because an existing vehicle's mileage may be unknown. A Trip cannot start until the vehicle's odometer has been initialized. Start odometer cannot be below `Vehicle.currentOdometer`; end odometer cannot be below the start odometer. `currentOdometer` is updated only when a Trip is successfully completed.
- Initializing or correcting a vehicle's known odometer will use a dedicated `PATCH /vehicles/:id/odometer` operation rather than the general vehicle update endpoint.
- The dedicated odometer update operation may only initialize an unknown value or increase `Vehicle.currentOdometer`; attempts to decrease it return HTTP 409 Conflict. No downward correction exception is supported for now; an audited administrative correction flow can be considered later if required.
- Actual start, completion, and cancellation timestamps are recorded by the server.
- Trips include origin and destination text, optional notes, and optional cancellation reason.
- Trip distance can be derived as end odometer minus start odometer; do not persist a duplicate distance field unless a later requirement justifies it.

The next design task is to review edge cases and translate these requirements into a concrete entity, database constraints/indexes, and API contract before implementation.

### Trip database integrity and field constraints

- Enforce Trip lifecycle consistency with a PostgreSQL CHECK constraint: each status must have the corresponding timestamps and odometer readings; planned requires `plannedStartAt`, in_progress requires `startedAt` and `startOdometer`, completed additionally requires `completedAt` and `endOdometer`, and cancelled requires `cancelledAt` while start/completion fields and odometer readings remain NULL.
- Preserve `plannedStartAt` as the planned schedule after a Trip starts or finishes; it is required for scheduled Trips but may be NULL for immediate Trips.
- `cancellationReason` is allowed only for cancelled Trips and remains optional.
- Odometer values are nonnegative integers; `endOdometer >= startOdometer`; equality is allowed.
- `completedAt >= startedAt`.
- `origin` and `destination` are required PostgreSQL `VARCHAR(255)` values, trimmed before persistence, and must not be empty after trimming.
- Add a partial unique index on `assignmentId` for rows where `status = 'in_progress'`, plus an ordinary index on `assignmentId` for assignment trip history. A standalone status index is deferred until query patterns justify it.

### Trip creation and start validation

- Both scheduled and immediate Trip creation require an existing active Assignment, an active Driver, and an active Vehicle whose status is `assigned`.
- Scheduled Trip creation does not require a known odometer and may coexist with another planned Trip; the odometer is checked when the Trip starts.
- Immediate Trip creation additionally requires no other in-progress Trip for the Assignment, an initialized `Vehicle.currentOdometer`, and `startOdometer >= currentOdometer`. It creates the Trip directly in `in_progress` and records `startedAt` on the server.
- Starting a scheduled Trip repeats the current eligibility checks, verifies the Trip is still `planned`, verifies no other in-progress Trip exists, and validates the supplied start odometer against the current vehicle odometer.

### Trip API decisions

- Use separate creation endpoints: `POST /trips` creates a scheduled Trip in `planned`; `POST /trips/immediate` creates a Trip directly in `in_progress`.
- Use explicit lifecycle command endpoints: `PATCH /trips/:id/start`, `PATCH /trips/:id/complete`, and `PATCH /trips/:id/cancel`. Do not expose arbitrary status changes through a generic update endpoint.
- Allow `PATCH /trips/:id` to edit only `plannedStartAt`, `origin`, `destination`, and `notes`, and only while the Trip is in `planned`. Once started, these fields are immutable.
- A Trip can be cancelled only while `planned`; `cancellationReason` is optional, `cancelledAt` is set by the server, and cancelled Trips are terminal and immutable. Cancellation does not change `Vehicle.currentOdometer`.
- Normalize an omitted, empty, or whitespace-only `cancellationReason` to `NULL`; do not persist empty strings.
- A Trip can be completed only while `in_progress`; `endOdometer` is required and must be greater than or equal to `startOdometer` (equal values are allowed when no distance was travelled). `completedAt` is set by the server. Completing a Trip and updating `Vehicle.currentOdometer` to `endOdometer` happen atomically in one transaction. Completed Trips are immutable and cannot be cancelled.
- Trip includes both `updatedAt` (maintained on edits/state changes) and a dedicated nullable `cancelledAt` timestamp for recording the actual cancellation time.

## Planned roadmap

The roadmap is a learning direction, not a rigid sequence. Introduce infrastructure and complexity when a real project requirement justifies them.

### Phase 1 — Core Backend

- [x] **01. NestJS & Infrastructure Foundations** — NestJS modules, controllers, providers and DI; REST API, DTO validation and Swagger; Docker Compose; PostgreSQL, TypeORM and migrations.
- [x] **02. Fleet Core & Assignment Management** — Vehicles, Drivers, Assignment workflows and history; transactions, row-level locks, constraints, centralized database error handling, filtering and pagination.

### Phase 2 — Business Workflows

- [ ] **03. Trip Management** — Trip data model and relationships; lifecycle/state transitions; start, complete and cancel workflows; odometer readings; business validation and transactions where required.
- [ ] **04. Maintenance Management** — Maintenance records and schedules; maintenance lifecycle and history; rules preventing assignment of vehicles that are unavailable for service.
- [ ] **05. Fleet Operations Improvements** — Cross-entity business workflows, data consistency, query/index optimization, API design refinements and preparation for multi-tenancy.

### Phase 3 — Real-time & Event-Driven Architecture

- [ ] **06. WebSocket & Real-time Communication** — HTTP polling vs WebSocket; WebSocket protocol vs Socket.IO; NestJS Gateways; JWT authentication and authorization; rooms, namespaces and broadcasting; reconnect/heartbeat handling; integration with Trip and Vehicle events; Redis adapter when horizontal scaling is needed. Build a live fleet dashboard.
- [ ] **07. Telematics & Data Ingestion** — GPS/IoT ingestion; location, speed and odometer updates; validation and normalization; high-frequency data handling; PostgreSQL vs DynamoDB access patterns; current vehicle state vs telemetry history; publish relevant live updates through WebSocket.
- [ ] **08. Messaging & Asynchronous Processing** — Event-driven architecture; NestJS events; message brokers; AWS SNS/SQS; producers/consumers; retries and dead-letter queues; idempotency; transactional outbox when a real workflow requires reliable event delivery.

### Phase 4 — Cloud & Production Engineering

- [ ] **09. AWS & Cloud Infrastructure** — IAM; Cognito and OAuth 2.0/OIDC; S3; Lambda; DynamoDB; SNS/SQS; CloudWatch; networking fundamentals; Terraform.
- [ ] **10. Production Readiness & DevOps** — Production Docker setup; GitHub Actions CI/CD; environment and secret management; logging, monitoring and health checks; graceful shutdown; performance profiling; security; horizontal scaling and AWS deployment.

### Cross-cutting topics

- Automated testing (unit, integration and e2e) after the core workflows are established.
- Redis and caching when justified by access patterns.
- PostgreSQL query analysis and `EXPLAIN ANALYZE` as query complexity grows.
- Multi-tenancy when designing tenant isolation and authorization.
- Backend security throughout the project.
- System design as the architecture grows.

## Concepts learned

- NestJS bootstrap, modules, Dependency Injection, and feature-based organization.
- Controller / Service separation.
- DTO classes, `class-validator`, `class-transformer`, global `ValidationPipe`, and partial update contracts.
- Built-in NestJS HTTP exceptions and default exception handling.
- Swagger document generation and DTO schema metadata.
- Docker images vs containers; Dockerfile vs Docker Compose.
- Compose services, port mapping, environment variables, named volumes, networks, and healthchecks.
- NestJS configuration with `ConfigModule` and `ConfigService`.
- TypeORM DataSource, entities, repositories, and NestJS repository injection.
- Entity metadata vs database schema and versioned migrations.
- Why TypeORM CLI needs its own DataSource configuration outside the NestJS dependency-injection context.
- PostgreSQL UNIQUE constraints and indexes, including partial unique indexes.
- Transactions: BEGIN, COMMIT, ROLLBACK, and ACID properties.
- Row-level locking with `SELECT ... FOR UPDATE` / TypeORM `pessimistic_write`.
- PostgreSQL MVCC and the visibility of committed vs uncommitted changes under READ COMMITTED.
- Difference between ordinary SELECT and locking reads/writes when a row is locked.
- Centralized handling of PostgreSQL query errors and stable application error codes.
- Mapping PostgreSQL SQLSTATE `23505` using the exact unique constraint/index name.
- TypeORM QueryBuilder filtering, joins, pagination, and count metadata.
- Date-only API values, TypeScript string representation, and PostgreSQL `DATE`.

## Architecture decisions

- The project will be developed incrementally. The high-level architecture is a direction, not a mandate to build every service upfront.
- PostgreSQL will own transactional business data.
- Services will own their data; cross-service access will use APIs or events rather than direct database reads.
- DynamoDB will be introduced when telemetry/current-state access patterns justify it.
- SNS/SQS and the transactional outbox will be introduced with a real asynchronous business workflow.
- Automated tests are intentionally out of scope initially.
- Routine CRUD endpoints will be grouped into functional implementation blocks rather than discussed one by one.
- Vehicles are operational assets with historical references; deactivation is preferred over hard deletion.
- Drivers are deactivated rather than deleted because assignment history may refer to them.
- License expiry is a calendar date and is stored as PostgreSQL `DATE` to avoid time-zone shifts.
- WebSocket will complement REST rather than replace it: REST remains for request/response operations and history; WebSocket is for live events and updates.
- Start with a single NestJS WebSocket Gateway and introduce Redis-based cross-instance broadcasting only when scaling requires it.
- Concurrent activate/deactivate operations currently use simple update semantics; do not introduce extra locking without a concrete requirement.
- Manual odometer initialization/increase uses a straightforward read-validate-save flow without an explicit transaction or row lock; because this is a low-frequency administrative operation, last-write-wins under rare concurrent updates is an accepted trade-off. Keep atomic transactions/locking for workflows such as Trip completion where related state changes must remain consistent.
- The repository is the source of truth for durable learning progress.

## Next task

Review remaining Trip edge cases, then finalize the Trip Entity, PostgreSQL constraints/indexes, and REST API contract before writing code.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
| NestJS bootstrap and DI | Created Fleet Service scaffold and Vehicles module; discussed bootstrap, module providers, DI runtime resolution, and controller/service separation | Complete |
| Vehicles API slice | Implemented vehicle operations, validation, error handling, UUIDs, and Swagger | Complete |
| Docker fundamentals | Learned image/container concepts and authored a PostgreSQL Compose configuration with persistent storage | Complete |
| PostgreSQL persistence | Connected NestJS and TypeORM to PostgreSQL; created entity, repository-based service, CLI DataSource, and migration | Complete |
| Persistence verification | Applied migration and manually verified vehicle API behavior against the database | Complete |
| Drivers API | Implemented DriversModule, PostgreSQL migration, date-only license expiry, Swagger, validation, and manual verification | Complete |
| Assignment foundations | Studied partial unique indexes, transactions, ACID, and pessimistic row locking | Complete |
| Assignment workflow | Implemented assign/unassign transactions, row locks, active-assignment indexes, deactivation guards, and centralized PostgreSQL error handling | Complete |
| Assignment read APIs | Implemented history filters, pagination, current-assignment lookups, response field selection, and UUID path validation | Complete |
| PostgreSQL unique-constraint mapping | Mapped known `23505` constraint names to domain-specific 409 responses with a safe fallback | Complete |
| Assignment concurrency review | Reviewed assign/unassign/deactivate interleavings; discussed MVCC; chose simple update semantics for activate/deactivate without extra locks | Complete |
| Roadmap update | Added Trip, Maintenance, WebSocket, Telematics, messaging, AWS and production engineering milestones | Complete |
| Trip Management requirements | Agreed on creation modes, lifecycle, assignment relationship, active-trip rules, unassign guard, odometer rules and planned-time semantics | In progress |
