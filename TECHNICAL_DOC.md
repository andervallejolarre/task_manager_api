# Task Manager API — Technical Document

**Project type:** REST API  
**Status:** In development  
**Author:** Ander Vallejo Larre  
**Date:** June 2026

---

## 1. Project Description

A RESTful API that allows users to register, authenticate, and manage personal tasks. Each user has a private set of tasks that only they can access. The API handles the full task lifecycle: creation, reading, updating, and deletion (CRUD), all protected behind JWT-based authentication.

This project is part of a deliberate learning roadmap focused on building a strong Junior Web Developer profile, with emphasis on TypeScript, authentication patterns, testing, and clean API architecture.

---

## 2. Goals

- Build a production-quality backend API from scratch using TypeScript
- Implement secure user authentication with hashed passwords and JWT tokens
- Practice writing unit and integration tests with Jest and Supertest
- Establish a solid understanding of the standard REST API development process
- Produce a well-documented, publicly available GitHub repository

---

## 3. Problematics

**P1 — TypeScript adoption**  
Coming from a JavaScript background, introducing TypeScript from the start adds a layer of friction. Types must be defined for models, controllers, middleware and request/response objects. The risk is slowing down development while learning the type system.

**P2 — Authentication complexity**  
Implementing secure authentication involves multiple interconnected pieces: password hashing, token generation, token verification, and route protection. Each piece must work correctly for the whole system to be secure.

**P3 — Testing unfamiliarity**  
Writing tests is a new practice. The challenge is understanding not just the syntax of Jest, but the mindset — what to test, how to structure tests, and how to test HTTP endpoints without running a live server.

**P4 — Environment and configuration management**  
Managing sensitive data (database URI, JWT secret) through environment variables requires a clear setup that works both locally and in a deployed environment.

---

## 4. How I'm Addressing Each Problematic

**P1 — TypeScript adoption**  
Starting with TypeScript from day one rather than converting later. Applying types incrementally — first to models and controllers where the structure is clearest, then to middleware and utilities. Using `strict: true` in tsconfig to enforce good habits from the start.

**P2 — Authentication complexity**  
Breaking authentication into two separate concerns: security (bcryptjs for password hashing) and session management (JWT for token generation and verification). Implementing them as isolated, testable functions before wiring them into routes.

**P3 — Testing unfamiliarity**  
Following a test-after approach for this project — building the feature first, understanding it, then writing tests that cover the happy path and main error cases. Using Supertest to test HTTP endpoints directly against the Express app without needing a running server.

**P4 — Environment and configuration management**  
Using dotenv for local development with a `.env` file. Adding `.env` to `.gitignore` immediately. Documenting all required environment variables in the README so any collaborator can set up the project without access to private credentials.

---

## 5. Architecture

```
Request → Route → Middleware (JWT check) → Controller → Model → MongoDB
                                                               ↓
Response ←—————————————————————————————————————————————————————
```

The project follows a standard MVC-inspired layered architecture:

- **Routes** — define endpoints and direct traffic to controllers
- **Middleware** — intercepts requests to verify authentication before reaching protected controllers
- **Controllers** — contain the business logic for each operation
- **Models** — define the data schema and interact with the database

---

## 6. Tools, Technologies and Protocols

**Node.js + Express**  
Chosen as the runtime and framework because they are the most in-demand backend stack in the Spanish job market (appeared in 6 of 8 analyzed job offers) and directly align with the skills developed during the bootcamp.

**TypeScript**  
Added over JavaScript to practice static typing, catch errors at compile time, and align with market demand. Appears in 72% of frontend and full-stack job listings in 2026. Configured with `strict: true` to enforce best practices.

**MongoDB + Mongoose**  
Chosen over SQL for this project because it aligns with existing knowledge from previous projects. The data structure (users with tasks) maps naturally to MongoDB documents. SQL (PostgreSQL) is planned for a later project in the roadmap.

**bcryptjs**  
Used for password hashing. Passwords are never stored in plain text — they are transformed into an irreversible hash before being saved to the database. On login, bcrypt compares the input against the stored hash without decoding it.

**JSON Web Tokens (JWT)**  
Used for stateless authentication. After login, the server generates a signed token containing the user's ID. The client sends this token in the Authorization header on every protected request. The server verifies the token without needing to query the database on every request.

**Jest + ts-jest**  
Used as the testing framework. Chosen because it is the industry standard, appears in multiple analyzed job offers, and integrates directly with TypeScript via ts-jest. Covers unit tests and integration tests in a single tool.

**Supertest**  
Used alongside Jest to test HTTP endpoints. Allows making requests to the Express app in tests without starting a real server — keeping tests fast and isolated.

**dotenv**  
Used to manage environment variables locally. Keeps sensitive credentials out of the codebase and version control.

**REST protocol**  
The API follows REST conventions: resource-based URLs, standard HTTP methods (GET, POST, PUT, DELETE), and standard status codes (200, 201, 400, 401, 404, 500).

---

## 7. Project Structure

```
task-manager-api/
├── src/
│   ├── controllers/     — Business logic per resource
│   ├── models/          — Mongoose schemas and TypeScript interfaces
│   ├── routes/          — endpoint definitions
│   ├── middleware/      — JWT authentication check
│   ├── types/           - Types and Interfaces for the entire app
│   ├── utils/           - Helper functions used by different files
│   ├── app.ts           — Entry point
│   └── index.ts         - Server and DB connection
├── tests/               — Jest + Supertest test files
├── .env                 — Environment variables (not committed)
├── .gitignore
├── jest.config.ts
├── tsconfig.json
└── package.json
```

---

## 8. API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST |  /register | Public | Register a new user |
| POST |   /login   | Public | Login and receive JWT token |
| POST |   /tasks | Protected | Create a new task |
| GET  |   /tasks | Protected | Get all tasks for logged in user |
| GET  |   /tasks/:taskId | Protected | Get one tasks for logged in user |
| PUT  |   /tasks/:taskId | Protected | Update a task |
| DELETE | /tasks/:taskId | Protected | Delete a task |

---

## 9. Environment Variables Required

```
PORT=
MONGODB_URL=
JWT_SECRET=
```

---

## 10. Conclusions

*This section will be completed at the end of the project.*

---

## 11. Next Steps

- [X] User model and schema
- [X] Auth controller (register + login)
- [X] JWT middleware
- [X] Task model and schema
- [X] Task controller (CRUD)
- [X] Tests for auth
- [X] Tests for task routes
- [ ] README with setup instructions and endpoint documentation