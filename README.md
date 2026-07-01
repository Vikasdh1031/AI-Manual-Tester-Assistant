# AI Manual Tester Assistant

An AI-powered full-stack productivity tool for manual QA testers. Helps with requirement analysis, test case generation, bug reporting, coverage checking, and more — all driven by GPT-4.

---

## Tech Stack

| Layer      | Technology                                              |
|------------|--------------------------------------------------------|
| Backend    | Java 21, Spring Boot 3.2, Spring Security, JWT, JPA    |
| Database   | MySQL 8.0, Flyway migrations                           |
| AI         | OpenAI GPT-4o-mini (swappable via `AiService` interface)|
| Frontend   | React 18, Vite, TypeScript, Tailwind CSS, Recharts      |
| DevOps     | Docker, Docker Compose, Nginx, multi-stage builds      |
| Export     | Apache POI (Excel), PDFBox (PDF parsing), Markdown      |

---

## Features

- **Requirement Analyzer** — paste text or upload PDF/DOCX; AI extracts features, business rules, validation points, dependencies, risks, and acceptance criteria
- **Test Case Generator** — AI generates professional manual test cases (functional, negative, boundary, security, accessibility, usability, compatibility, regression)
- **Test Case Library** — full CRUD, search, filter by type/priority, duplicate, version tracking
- **Test Execution** — create execution runs, track PASS/FAIL/BLOCKED/NOT_EXECUTED per case, add notes and actual results
- **Bug Report Generator** — AI generates a full bug report from a one-line description and optional logs
- **Screenshot Analyzer** — upload a UI screenshot; GPT-4 Vision detects layout issues, accessibility problems, and visual bugs, then drafts a bug report
- **Coverage Checker** — AI analyzes how well your test cases cover a requirement and lists specific gaps
- **AI Chat Assistant** — persistent session chat for testing questions (BVA, EP, regression, accessibility, etc.)
- **Export** — Excel, Markdown, JSON for both test cases and bug reports
- **Dark / Light mode** — full theme toggle
- **JWT Auth** — register, login, forgot password, profile management

---

## Quick Start (Docker — recommended)

### Prerequisites
- Docker Desktop installed and running
- An OpenAI API key

### Steps

```bash
# 1. Clone or unzip the project
cd ai-manual-tester

# 2. Set your OpenAI key
cp .env.example .env
# Edit .env and set: OPENAI_API_KEY=sk-...

# 3. Start everything
docker compose up --build

# App is ready at:
#   Frontend  →  http://localhost:5173
#   Backend   →  http://localhost:8080
#   Swagger   →  http://localhost:8080/swagger-ui.html
```

Default login credentials (pre-seeded):

| Username | Password  |
|----------|-----------|
| `vikas`  | `Test@1234` |
| `testuser` | `Test@1234` |

---

## Local Development (without Docker)

### Backend

```bash
cd backend

# 1. Start MySQL locally (or use Docker just for MySQL)
docker run -d --name amt-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpass123 \
  -e MYSQL_DATABASE=ai_manual_tester \
  -p 3306:3306 mysql:8.0

# 2. Configure application.properties
#    Set spring.datasource.password and app.openai.api-key

# 3. Run
./mvnw spring-boot:run
# Backend available at http://localhost:8080
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend available at http://localhost:5173
```

---

## Project Structure

```
ai-manual-tester/
├── backend/
│   ├── src/main/java/com/aimanualtester/
│   │   ├── config/          # Security, Swagger, AppConfig
│   │   ├── controller/      # REST controllers (one per feature)
│   │   ├── dto/             # Request + Response DTOs
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Custom exceptions + GlobalExceptionHandler
│   │   ├── repository/      # Spring Data JPA repos
│   │   ├── security/        # JWT filter, util, UserDetailsService
│   │   ├── service/
│   │   │   ├── ai/          # AiService interface + OpenAiService impl
│   │   │   └── impl/        # All business services
│   │   └── util/            # FileParserUtil, ExportUtil
│   └── src/main/resources/
│       ├── application.properties
│       └── db/migration/V1__init_schema.sql
├── frontend/
│   └── src/
│       ├── api/             # Axios client + all API functions
│       ├── components/      # Layout + common reusable components
│       ├── contexts/        # AuthContext, ThemeContext
│       ├── pages/           # One folder per feature
│       └── types/           # TypeScript interfaces
├── docker-compose.yml
└── README.md
```

---

## API Reference

Swagger UI is available at **http://localhost:8080/swagger-ui.html** when the backend is running.

### Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| POST | `/api/requirements/text` | Analyze pasted text |
| POST | `/api/requirements/file` | Analyze PDF/DOCX |
| POST | `/api/test-cases/generate` | AI-generate test cases |
| GET  | `/api/test-cases` | Search/filter test cases |
| POST | `/api/executions` | Create test run |
| PUT  | `/api/executions/{id}/results/{rid}` | Update result status |
| POST | `/api/bugs/generate` | AI-generate bug report |
| GET  | `/api/coverage/analyze/{reqId}` | Coverage analysis |
| POST | `/api/chat` | Chat with AI assistant |
| POST | `/api/screenshot/analyze` | Analyze screenshot |
| GET  | `/api/export/test-cases/excel` | Download Excel |
| GET  | `/api/export/test-cases/markdown` | Download Markdown |
| GET  | `/api/dashboard` | Stats + recent activity |

---

## Configuration Reference

All backend config is in `backend/src/main/resources/application.properties`:

```properties
# Required — your OpenAI key
app.openai.api-key=sk-...

# Model — gpt-4o-mini is fast and cheap; use gpt-4o for screenshot analysis
app.openai.model=gpt-4o-mini

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/ai_manual_tester?...
spring.datasource.username=root
spring.datasource.password=yourpassword

# JWT secret — change this in production (must be 32+ characters)
app.jwt.secret=ChangeThisToA256BitSecretKey...
```

---

## Swapping the AI Provider

The AI layer is fully abstracted behind `AiService`:

```java
// service/ai/AiService.java
public interface AiService {
    String chat(String systemPrompt, List<Map<String, String>> messages);
    String complete(String systemPrompt, String userMessage);
}
```

To use a different provider (Anthropic, Gemini, Azure OpenAI, Ollama), create a new class implementing `AiService`, annotate it `@Primary`, and remove `@Primary` from `OpenAiService`.

---

## Database Schema

The MySQL schema is applied automatically on first boot via Flyway from:

```
backend/src/main/resources/db/migration/V1__init_schema.sql
```

Key tables: `users`, `requirements`, `extracted_features`, `test_scenarios`, `test_cases`, `test_case_steps`, `test_executions`, `test_execution_results`, `bug_reports`, `attachments`, `coverage_reports`, `ai_conversations`, `ai_messages`, `audit_logs`

---

## Production Checklist

- [ ] Change `app.jwt.secret` to a strong random 256-bit value
- [ ] Set `OPENAI_API_KEY` via environment variable (never hardcode)
- [ ] Use a managed MySQL instance (RDS, Cloud SQL, PlanetScale)
- [ ] Set `app.cors.allowed-origins` to your actual domain
- [ ] Configure SMTP credentials for forgot-password emails
- [ ] Mount a persistent volume for `/app/uploads`
- [ ] Enable HTTPS via a reverse proxy (Nginx, Caddy, Traefik)

---

## License

MIT — built by Vikas D H as a portfolio project demonstrating full-stack Java + React + AI integration.
