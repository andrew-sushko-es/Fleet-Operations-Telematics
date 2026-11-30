# Learning Progress

## Project

**Fleet Operations & Telematics Platform**

Learning style: implementation-first, with focused just-in-time explanations and code review.

## Current status

- [x] Domain selected: Fleet Operations & Telematics
- [x] Product direction defined: multi-tenant fleet management and telematics
- [x] High-level technology direction selected
- [x] Learning approach agreed: build first; theory when needed
- [ ] First application implemented

## Current milestone

### Milestone 01 — First Fleet Service implementation

**Goal:** Build a small but working NestJS application for vehicle registration and listing.

Definition of Done:
- [ ] NestJS application starts locally
- [ ] A `vehicles` module exists
- [ ] `POST /vehicles` creates a vehicle
- [ ] `GET /vehicles` lists vehicles
- [ ] Incoming data is validated
- [ ] Vehicle data is persisted in PostgreSQL
- [ ] Application and PostgreSQL run through Docker Compose

**Initial scope:** Do not add Cognito, AWS deployment, microservices, or automated tests yet. Introduce those when the project reaches the relevant requirement.

## Completed work

No implementation sessions completed yet.

## Concepts learned

To be updated after implementation and review. Record concepts that were actually discussed and applied, not topics merely listed in the roadmap.

## Architecture decisions

- The project will be developed incrementally. The high-level architecture is a direction, not a mandate to build every service upfront.
- PostgreSQL will own transactional business data.
- Services will own their data; cross-service access will use APIs or events rather than direct database reads.
- DynamoDB will be introduced when telemetry/current-state access patterns justify it.
- SNS/SQS and the transactional outbox will be introduced with a real asynchronous business workflow.
- Automated tests are intentionally out of scope initially.
- The repository is the source of truth for durable learning progress.

## Next task

Start Milestone 01. First inspect the local development setup and create the initial NestJS application. Learn the NestJS project structure while creating the app; do not front-load a large architecture exercise.

## Session log

| Session | Outcome | Status |
|---|---|---|
| Project setup | Selected domain, goals, learning approach, and first milestone | Complete |
