# Fleet Operations & Telematics Platform

A hands-on backend engineering project for learning NestJS, distributed systems, and AWS by building a realistic multi-tenant fleet management platform.

The project is intentionally implementation-first: concepts are introduced when they are needed to solve a concrete engineering problem.

## Product scope

The platform helps companies manage:
- Organizations, members, and access roles
- Vehicles, drivers, and tracking devices
- Trips, assignments, and trip lifecycle
- GPS telemetry and vehicle state
- Geofences and operational alerts
- Vehicle maintenance schedules and service records

The system is designed as a multi-tenant SaaS application. A tenant's business data must not be visible to another tenant.

## Learning goals

Build practical skills in:
- NestJS application structure, dependency injection, validation, and configuration
- PostgreSQL data modeling, migrations, transactions, and concurrency
- Service boundaries and communication between independently deployable services
- Event-driven architecture with SNS and SQS
- Idempotency, retries, dead-letter queues, and the transactional outbox pattern
- AWS Cognito, OAuth 2.0 / OIDC, JWT validation, and authorization
- DynamoDB access patterns and telemetry state
- AWS Lambda, S3, SES, and EventBridge
- Docker, Terraform, IAM, ECS/Fargate, and GitHub Actions OIDC-based deployment
- Logging, metrics, and operational troubleshooting

## Technology direction

| Area | Planned technology |
|---|---|
| Language | TypeScript |
| Backend | NestJS |
| Package management | pnpm workspaces |
| Relational storage | PostgreSQL |
| NoSQL storage | DynamoDB |
| Messaging | SNS and SQS |
| Serverless processing | AWS Lambda |
| Identity | Amazon Cognito |
| Object storage | Amazon S3 |
| Email | Amazon SES |
| Containers | Docker |
| AWS runtime | ECS with Fargate |
| Infrastructure as Code | Terraform |
| CI/CD | GitHub Actions with AWS OIDC |
| Observability | Amazon CloudWatch |

This is a target direction, not a requirement to introduce every component at the beginning. Services and infrastructure will be added when a real project requirement gives us a reason to use them.

## Learning approach

We follow a build-first loop:

1. Pick one concrete product requirement.
2. Learn only the concepts needed to implement it well.
3. Implement the functionality.
4. Review the code and discuss trade-offs.
5. Record the outcome and move to the next task.

Initial time allocation is a guideline: roughly 20% focused explanation, 60% implementation, and 20% review and consolidation.

We will not write automated tests initially. We will verify behavior manually with Swagger, Postman, and curl. Testing can be introduced later as a separate learning decision.

## Repository structure (target)

The structure will evolve with the implementation. We will not create empty applications or infrastructure folders just to match a diagram.

```text
apps/
  edge-api/
  fleet-service/
  trip-service/
  telemetry-service/
  maintenance-service/
lambdas/
libs/
tools/
infra/terraform/
docs/
  architecture/
  decisions/
  LEARNING_PROGRESS.md
```

## Current milestone

**Milestone 01 — First Fleet Service implementation**

Build a NestJS application that can create and list vehicles. Add request validation, persist records in PostgreSQL, and run the application and database locally with Docker Compose.

See [Learning Progress](docs/LEARNING_PROGRESS.md) for the current task and completion criteria.
