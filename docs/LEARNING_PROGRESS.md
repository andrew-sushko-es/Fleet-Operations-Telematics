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
- [x] Vehicle Assignment Entity and PostgreSQL migration implemented with two partial unique indexes and foreign keys
- [x] Assign and unassign workflows implemented with transactions and pessimistic row locks
- [x] Driver and vehicle deactivation synchronized with assignment operations
- [x] Centralized database exception filter added for selected PostgreSQL SQLSTATE codes
- [x] Assignment workflow manually verified against PostgreSQL
- [x] Assignment history and current-assignment read APIs implemented with filters and pagination
- [x] UUID validation added to assignment route parameters
- [x] PostgreSQL `23505` mapped by exact unique constraint/index name to domain-specific error codes

## Current milestone

### Milestone 02 — Driver & Vehicle Assignment

Vehicles, drivers, and assignment history are persisted in PostgreSQL and exposed through separate NestJS feature modules.

The Driver model includes:
- UUID primary key.
- Full name and unique license number.
- License expiry as a calendar date, not a timestamp.
- Active/inactive lifecycle.
- Created/updated timestamps.

Driver API supports create, list with optional active filter, retrieve, partial update, activate, and deactivate.

The assignment workflow supports assigning a vehicle to a driver and completing an assignment while retaining history. Both operations use database transactions and row-level locks. PostgreSQL partial unique indexes enforce at most one active assignment per driver and per vehicle. Read APIs expose assignment history with driver/vehicle/status filters and pagination, plus current assignments. Response relations select only the fields needed by these endpoints. UUID route parameters are validated before reaching the database. The database exception filter maps PostgreSQL `23505` by exact constraint/index name to domain-specific conflicts for duplicate driver licenses, duplicate vehicle registrations, and active-assignment uniqueness.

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
- The repository is the source of truth for durable learning progress.

## Next task

Review concurrency behavior for assign, unassign, and deactivation. Then choose the next implementation milestone.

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
