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
- [x] In-memory Vehicles API implemented: list, get, create, update, activate/deactivate, and delete endpoint
- [x] Global request validation configured with `ValidationPipe`
- [x] Swagger bootstrap added
- [ ] Resolve code-review findings in the Vehicles API
- [ ] Persist vehicles in PostgreSQL
- [ ] Run application and PostgreSQL through Docker Compose

## Current milestone

### Milestone 01 — Working Fleet Service

**Goal:** Build a working Vehicles API, review its design, then replace temporary in-memory storage with PostgreSQL.

Current implementation is on `main`. The functional API slice is present, but a review found a few issues to address before moving on:

1. `deleteItem()` calls `filter()` but discards the returned array, so the delete endpoint does not delete anything. Decide whether to remove hard deletion in favor of deactivation (recommended for vehicles with operational history), or implement it correctly.
2. `VehicleUpdateDTO` inherits all required fields from the create DTO and additionally requires `isActive`. Decide whether updates are full replacement (`PUT`) or partial updates (`PATCH`); do not expose activation state through the general update DTO if activation/deactivation has dedicated endpoints.
3. `registrationNumber` is uppercased but not trimmed. Normalize whitespace and case without coercing non-string values into strings.
4. Swagger still has the sample "Cats" title, description, and tag. Add vehicle-oriented metadata and DTO schema metadata.
5. `@nestjs/swagger` is imported by runtime application code but is currently in `devDependencies`; move it to runtime `dependencies` so production installs can run the app.
6. Replace the sequential ID derived from the last array item with an ID strategy that does not depend on array ordering or deletion (for example, `randomUUID()`).

Naming cleanup worth doing in the same pass:
- Use conventional PascalCase DTO class names such as `CreateVehicleDto` and `UpdateVehicleDto`.
- Use kebab-case filenames such as `create-vehicle.dto.ts` and singular model filename `vehicle.model.ts`.
- Mark injected service dependencies `readonly`.

After the review findings are fixed, verify the API manually via Swagger/Postman/curl and then introduce PostgreSQL persistence.

**Initial scope:** Do not add Cognito, AWS deployment, separate microservices, or automated tests yet. Introduce those when the project reaches the relevant requirement.

## Concepts learned

- NestJS bootstrap: `NestFactory.create(AppModule)` creates the application and initializes its module/dependency graph; `app.listen()` starts the HTTP listener.
- Dependency Injection: providers must be registered in a module context; TypeScript's static type checking does not guarantee that Nest can resolve a provider at runtime.
- Controller / Service separation: controllers handle the HTTP boundary; services contain application logic and can be reused by other entry points.
- Request validation: DTO classes + `class-validator` decorators + global `ValidationPipe`.
- ValidationPipe options: `whitelist`, `forbidNonWhitelisted`, and `transform`.
- HTTP error handling: built-in NestJS exceptions such as `NotFoundException` and `ConflictException` are converted into HTTP responses by the default exception layer.
- Swagger bootstrap: `DocumentBuilder` and `SwaggerModule` expose API documentation; DTO schema metadata must be supplied for useful request schemas.

## Architecture decisions

- The project will be developed incrementally. The high-level architecture is a direction, not a mandate to build every service upfront.
- PostgreSQL will own transactional business data.
- Services will own their data; cross-service access will use APIs or events rather than direct database reads.
- DynamoDB will be introduced when telemetry/current-state access patterns justify it.
- SNS/SQS and the transactional outbox will be introduced with a real asynchronous business workflow.
- Automated tests are intentionally out of scope initially.
- Routine CRUD endpoints will be grouped into functional implementation blocks rather than discussed one by one.
- Vehicles are operational assets with historical references; prefer deactivation over hard deletion unless a specific hard-delete requirement exists.
- The repository is the source of truth for durable learning progress.

## Next task

Address the Vehicles API code-review findings as one cleanup pass. Then run the application/build and manually verify the functional API. After that, move to PostgreSQL persistence.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
| NestJS bootstrap and DI | Created Fleet Service scaffold and Vehicles module; discussed bootstrap, module providers, DI runtime resolution, and controller/service separation | Complete |
| Vehicles API slice | Implemented in-memory CRUD/activation API, request validation, and Swagger bootstrap; code review findings recorded for cleanup | In review |
