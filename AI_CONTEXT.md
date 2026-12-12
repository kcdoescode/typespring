# TypeSpring — AI Context & Permanent Engineering Rules

## Project Overview
TypeSpring is a free Java & Spring Boot code-typing practice application.

## Architecture
- **Modular monolith**: Spring Boot 4.2.0 (Java 25 LTS, Maven) + React/Vite/TypeScript + PostgreSQL (`postgres:16-alpine`).
- **Package by feature, never by layer**: Organize the backend under feature packages (`catalog`, `auth`, `practice`, `review`), not global `controller/`, `service/`, `repository/`, or `entity/` packages.

## Backend Rules
- **DTOs**: Use Java `record` DTOs only at API boundaries; never return JPA entities directly.
- **Dependency injection**: Use constructor injection only (no field injection).
- **Transactions**: Place `@Transactional` on service methods/classes only (never on controllers or repositories).
- **Database schema**: Use Flyway for all schema changes, with Hibernate configured as `ddl-auto: validate`.
- **Error handling**: Return RFC 9457 `ProblemDetail` responses for errors.

## Frontend Rules
- **TypeScript**: Strict mode enabled; never use `any`.
- **Server state**: Use TanStack Query for server state management.
- **Validation**: Use Zod for all external data validation (API responses, content/config payloads).
- **Typing engine**: Keep the typing engine as pure TypeScript with zero React or DOM dependencies inside.

## UI Style
- **Theme**: Clean, flat, distraction-free, student-first light theme.
- **Forbidden styles**: NO glassmorphism, NO neon gradients.
- **Color palette**:
  - Surface: `#f8f9fa`
  - Primary text: `#1f0104`
  - Borders / muted: `#b9bdc7`
  - Soft accents: `#c8d7f6`
  - Primary CTA / progress: `#ea940c`
