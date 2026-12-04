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
- [x] Initial `VehiclesModule` and vehicle API implemented
- [x] Global request validation configured with `ValidationPipe`
- [x] Swagger configured for Fleet Operations API
- [x] Vehicles API review findings addressed
- [x] Docker fundamentals and Docker Compose configuration practiced
- [x] PostgreSQL configured in Docker Compose with persistent named volume
- [x] NestJS configuration loaded from environment variables
- [x] TypeORM connected to PostgreSQL
- [x] `VehicleEntity` and TypeORM repository persistence implemented
- [x] TypeORM CLI DataSource and migration scripts configured
- [x] Initial vehicles migration generated and applied
- [x] Vehicles API manually verified end-to-end against PostgreSQL

## Current milestone

### Milestone 01 — Persistent Fleet Service

The first Fleet Service vertical slice is implemented and manually verified:
- Feature-based NestJS module structure.
- Create and partial-update DTOs.
- Global validation with `whitelist`, `forbidNonWhitelisted`, and `transform`.
- Built-in HTTP exceptions for missing vehicles and duplicate registration numbers.
- Swagger metadata and DTO schema properties.
- Docker Compose PostgreSQL service with a named data volume.
- Environment-based database configuration through `@nestjs/config`.
- TypeORM integration using `forRootAsync` and feature-scoped repositories.
- `VehicleEntity` maps the vehicles table, including enum status and timestamps.
- Database schema is managed through migrations; `synchronize` remains disabled.
- TypeORM CLI uses a standalone DataSource and loads environment variables independently of NestJS.
- Vehicles can be created, listed, retrieved, partially updated, activated, and deactivated through the API.
- Manual checks confirmed persistence, duplicate-registration conflict handling, partial updates, and active/inactive list behavior.

**Initial scope boundaries:** Cognito, AWS deployment, separate microservices, telemetry storage, messaging, and automated tests remain out of scope until a real workflow requires them.

## Concepts learned

- NestJS bootstrap, module initialization, and Dependency Injection.
- Controller / Service separation.
- DTO classes, `class-validator`, `class-transformer`, and global `ValidationPipe`.
- Built-in NestJS HTTP exceptions and default exception handling.
- Swagger document generation and DTO schema metadata.
- Docker images vs containers; Dockerfile vs Docker Compose.
- Compose services, port mapping, environment variables, named volumes, networks, and healthchecks.
- NestJS configuration with `ConfigModule` and `ConfigService`.
- TypeORM DataSource, entities, repositories, and NestJS repository injection.
- Entity metadata vs database schema and versioned migrations.
- Why TypeORM CLI needs its own DataSource configuration outside the NestJS dependency-injection context.
- PostgreSQL uniqueness constraints as the database-level integrity guarantee, in addition to service-level checks.

## Architecture decisions

- The project will be developed incrementally. The high-level architecture is a direction, not a mandate to build every service upfront.
- PostgreSQL will own transactional business data.
- Services will own their data; cross-service access will use APIs or events rather than direct database reads.
- DynamoDB will be introduced when telemetry/current-state access patterns justify it.
- SNS/SQS and the transactional outbox will be introduced with a real asynchronous business workflow.
- Automated tests are intentionally out of scope initially.
- Routine CRUD endpoints will be grouped into functional implementation blocks rather than discussed one by one.
- Vehicles are operational assets with historical references; deactivation is preferred over hard deletion.
- The repository is the source of truth for durable learning progress.

## Next task

Move from the initial vehicle persistence slice into the next meaningful fleet-domain capability. Before adding infrastructure, define the business workflow and its data requirements. A suitable next increment is vehicle assignment to a driver, including the relevant domain rules and relational model.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
| NestJS bootstrap and DI | Created Fleet Service scaffold and Vehicles module; discussed bootstrap, module providers, DI runtime resolution, and controller/service separation | Complete |
| Vehicles API slice | Implemented vehicle operations, validation, error handling, UUIDs, and Swagger | Complete |
| Docker fundamentals | Learned image/container concepts and authored a PostgreSQL Compose configuration with persistent storage | Complete |
| PostgreSQL persistence | Connected NestJS and TypeORM to PostgreSQL; created entity, repository-based service, CLI DataSource, and migration | Complete |
| Persistence verification | Applied migration and manually verified vehicle API behavior against the database | Complete |
