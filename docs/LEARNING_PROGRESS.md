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
- [x] Initial `VehiclesModule` created
- [x] In-memory Vehicles API implemented with create, list, get, update, activate, and deactivate operations
- [x] Global request validation configured with `ValidationPipe`
- [x] Swagger configured for Fleet Operations API
- [x] Vehicles API review findings addressed
- [ ] Verify the updated application build and API manually
- [ ] Persist vehicles in PostgreSQL
- [ ] Run application and PostgreSQL through Docker Compose

## Current milestone

### Milestone 01 — Working Fleet Service

The in-memory Vehicles API has been implemented and refactored:
- Feature-based module structure.
- Create and partial-update DTOs.
- Global validation with `whitelist`, `forbidNonWhitelisted`, and `transform`.
- Built-in HTTP exceptions for missing vehicles and duplicate registration numbers.
- UUID-based identifiers.
- Registration number trimming and uppercasing.
- Activation/deactivation instead of hard deletion.
- Swagger metadata and DTO schema properties.
- Swagger package is a runtime dependency.

Next: update the lockfile locally, run the build, and manually verify the API. Then introduce PostgreSQL persistence and migrations.

**Initial scope:** Do not add Cognito, AWS deployment, separate microservices, or automated tests yet. Introduce those when the project reaches the relevant requirement.

## Concepts learned

- NestJS bootstrap and module initialization.
- Dependency Injection and runtime provider resolution.
- Controller / Service separation.
- DTO classes, `class-validator`, `class-transformer`, and global `ValidationPipe`.
- Built-in NestJS HTTP exceptions and default exception handling.
- Swagger document generation and DTO schema metadata.
- Feature-based module organization.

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

Run `pnpm install` from the repository root to refresh the lockfile after moving Swagger into runtime dependencies. Then run `pnpm --filter fleet-service build` and manually verify the API through Swagger or curl.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
| NestJS bootstrap and DI | Created Fleet Service scaffold and Vehicles module; discussed bootstrap, module providers, DI runtime resolution, and controller/service separation | Complete |
| Vehicles API slice | Implemented and refactored in-memory vehicle operations, validation, error handling, UUIDs, and Swagger | Implemented; local build verification pending |
