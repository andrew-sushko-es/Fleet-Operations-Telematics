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
- [x] `GET /vehicles` implemented using an in-memory collection
- [ ] Complete the initial Vehicles API
- [ ] Persist vehicles in PostgreSQL
- [ ] Run application and PostgreSQL through Docker Compose

## Current milestone

### Milestone 01 — Working Fleet Service

**Goal:** Build a small but complete Fleet Service slice, then replace temporary in-memory storage with PostgreSQL.

Current implementation:
- `VehiclesModule`, `VehiclesController`, and `VehiclesService` exist.
- `GET /vehicles` returns the collection from the service.
- Vehicle shape is currently represented by a TypeScript interface.
- Storage is temporary and in-memory.

Next implementation block:
- Complete vehicle operations as one coherent API slice: create, list, get by ID, update, and deactivate/archive.
- Add request DTOs and validation.
- Handle missing vehicles and duplicate registration numbers consistently.
- Verify the endpoints manually with Swagger, Postman, or curl.

After the in-memory API is complete, introduce PostgreSQL, persistence mapping, and migrations. Do not add a database before there is a working application slice to persist.

**Initial scope:** Do not add Cognito, AWS deployment, separate microservices, or automated tests yet. Introduce those when the project reaches the relevant requirement.

## Concepts learned

- NestJS bootstrap: `NestFactory.create(AppModule)` creates the application and initializes its module/dependency graph; `app.listen()` starts the HTTP listener.
- Dependency Injection: providers must be registered in a module context; TypeScript's static type checking does not guarantee that Nest can resolve a provider at runtime.
- Controller / Service separation: controllers handle the HTTP boundary; services contain application logic and can be reused by other entry points.

## Architecture decisions

- The project will be developed incrementally. The high-level architecture is a direction, not a mandate to build every service upfront.
- PostgreSQL will own transactional business data.
- Services will own their data; cross-service access will use APIs or events rather than direct database reads.
- DynamoDB will be introduced when telemetry/current-state access patterns justify it.
- SNS/SQS and the transactional outbox will be introduced with a real asynchronous business workflow.
- Automated tests are intentionally out of scope initially.
- Routine CRUD endpoints will be grouped into functional implementation blocks rather than discussed one by one.
- The repository is the source of truth for durable learning progress.

## Next task

Complete the initial in-memory Vehicles API as one block, including DTO validation, ID lookup, update, and deactivation/archive. Then review the complete slice and move to PostgreSQL persistence.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
| NestJS bootstrap and DI | Created Fleet Service scaffold and Vehicles module; discussed bootstrap, module providers, DI runtime resolution, and controller/service separation | In progress |
| Vehicles API slice | Complete create/read/update/deactivate operations and validation | Next |
