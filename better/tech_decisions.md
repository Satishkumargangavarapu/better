# WLE Task Manager — Architecture & Technical Decisions

## Overview

WLE Task Manager is a minimal full-stack CRUD application demonstrating modern best practices in Python backend development, database design, and frontend integration. The project prioritizes simplicity, testability, and AI-assisted development.

---

## Key Technical Decisions

### 1. Backend: Flask instead of Django or FastAPI

**Decision:** Use Flask with SQLAlchemy for the REST API.

**Rationale:**
- **Lightweight:** Minimal boilerplate for simple CRUD operations
- **Teachable:** Clear request/response flow; easy to reason about
- **Extensible:** Simple to add decorators, middleware, and extensions as needs grow
- **Production-ready:** Battle-tested in production; scales well when paired with Gunicorn

**Trade-offs:**
- FastAPI would offer async I/O and auto-generated OpenAPI docs out of the box (better for high-concurrency APIs)
- Django is more opinionated and feature-complete (better for large teams and monoliths)

**Decision remains valid for:** MVP, small-team development, learning projects.

---

### 2. Database: SQLite instead of PostgreSQL or MySQL

**Decision:** SQLite with Flask-SQLAlchemy.

**Rationale:**
- **Zero setup:** File-based, no separate DB server to configure or run
- **Development speed:** Developers can start writing code in minutes
- **Testing:** Easy to create in-memory databases for unit tests
- **Deployment:** Fallback-friendly; static HTML client doesn't require a separate database process

**Trade-offs:**
- SQLite has limited concurrency (one writer at a time)
- No full-text search or advanced features (UUID generation, JSON queries) out of the box
- Multi-process deployments need careful file locking

**When to upgrade:** Once you have multiple concurrent writers or need horizontal scaling, migrate to PostgreSQL. This is a straightforward code change: swap the DB URI in `app.config`, and SQLAlchemy handles the rest.

---

### 3. Frontend: Dual Strategy (React + Static HTML Fallback)

**Decision:** Provide both a React development frontend and a static HTML production fallback.

**Rationale:**
- **Flexibility:** React for modern development tooling (hot reload, component reuse); static HTML for environments without Node.js
- **Decoupling:** Backend API is truly independent of frontend—clients are interchangeable
- **Accessibility:** No single point of failure; app works even if npm is broken or unavailable
- **Learning value:** Demonstrates that good API design abstracts the client layer

**Frontend architectures:**

| Version | Location | Use Case | Pros | Cons |
|---------|----------|----------|------|------|
| React | `frontend/src/App.js` | Development | Hot reload, JSX, component reuse | Requires Node.js and npm |
| Static HTML | `frontend/dist/index.html` | Production (fallback) | Zero dependencies, instant load | No build tooling, manual DOM updates |

**Trade-offs:**
- Maintaining two frontends can drift out of sync if not disciplined
- Static HTML is harder to extend (e.g., adding a new form field)

**Mitigation:** Keep the static HTML minimal and focused on core CRUD. For advanced features, use React.

---

### 4. No Authentication (Intentional)

**Decision:** Skip JWT, OAuth, or session-based auth in the MVP.

**Rationale:**
- **Scope:** Demo app for learning, not a multi-user system
- **Later addition:** Auth is orthogonal to CRUD logic; easy to bolt on when needed

**When to add:** Once you support user accounts, require authentication on all protected endpoints.

**Implementation plan:**
```python
# Pseudo-code for future auth
@app.route('/tasks', methods=['POST'])
def create_task():
    token = request.headers.get('Authorization')
    user = verify_token(token)  # Add this
    new_task = Task(user_id=user.id, title=...)
    # ...
```

---

### 5. API Design: RESTful with CRUD Semantics

**Decision:** Simple REST endpoints (GET, POST, PUT, DELETE) on `/tasks` resource.

**Rationale:**
- **Predictable:** Developers know what to expect
- **Cacheable:** HTTP verbs map to CRUD operations; caching proxies understand intent
- **Testable:** Easy to verify with curl or Postman

**Endpoints:**
```
GET    /tasks         # List all
POST   /tasks         # Create
PUT    /tasks/<id>    # Update
DELETE /tasks/<id>    # Delete
```

**Not included:**
- Pagination (add if task list grows to >1000)
- Filtering/sorting (add if searching by tags/priority is needed)
- Batch operations (add if bulk updates are common)

**Alternative considered:** GraphQL. Decision: Overkill for CRUD; REST is simpler to understand and test.

---

### 6. Deployment Strategy: Static-File Serving from Flask

**Decision:** Flask app serves the static frontend directly; no separate nginx or CDN.

**Rationale:**
- **Single process:** One service to deploy and monitor
- **Development-friendly:** `python app.py` starts everything
- **Fallback advantage:** Works even if the React build fails

**Code:**
```python
dist_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend', 'dist'))

@app.route('/')
def serve_index():
    index_path = os.path.join(dist_dir, 'index.html')
    if os.path.exists(index_path):
        return send_from_directory(dist_dir, 'index.html')
    return jsonify({'message': 'API running.'})
```

**Trade-offs:**
- Flask is slower than nginx at serving static files
- Not suitable for high-traffic sites (use nginx or CDN)

**When to change:** If frontend serves >1000s of requests per second, offload to nginx.

---

### 7. Testing: Framework Setup, No Implementation (Yet)

**Decision:** Create testable code; defer test implementation to Phase 2.

**Rationale:**
- **Scope:** Demo app must be minimal and runnable
- **Foundation:** Stateless API + hooks-based React = easy to test
- **Best practice:** Add tests before shipping, not after

**Test plan:**
```python
# backend/test_app.py (pytest)
def test_get_tasks():
    client = app.test_client()
    response = client.get('/tasks')
    assert response.status_code == 200
    assert isinstance(response.json, list)

def test_create_task():
    client = app.test_client()
    response = client.post('/tasks', json={'title': 'Test'})
    assert response.status_code == 201
    assert 'id' in response.json
```

```javascript
// frontend/src/App.test.js (Jest + React Testing Library)
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders add button', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
});
```

---

### 8. AI Guidance & Prompting Rules

**Decision:** Commit guidance files (`claude.md`, `agents.md`, `prompting_rules.md`, etc.) to the repo.

**Rationale:**
- **Consistency:** Humans and AI follow the same conventions
- **Onboarding:** New team members know how to interact with AI tools
- **Governance:** Encode constraints (no secrets, minimal deps, code style)

**Files:**
- `claude.md` — When and how to use Claude for this project
- `agents.md` — Custom agent workflows
- `prompting_rules.md` — How to ask for code changes
- `constraints.md` — Project guardrails
- `coding_standards.md` — Style and structure expectations

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                   Static Client (or React)          │
│           (frontend/dist/index.html or npm)         │
└─────────────────────┬───────────────────────────────┘
                      │
                      ├─ GET /tasks
                      ├─ POST /tasks
                      ├─ PUT /tasks/<id>
                      └─ DELETE /tasks/<id>
                      │
┌─────────────────────▼───────────────────────────────┐
│                Flask API (app.py)                   │
│  ┌─────────────────────────────────────────────┐   │
│  │  CORS Middleware (allow all origins)        │   │
│  │  Routes: GET, POST, PUT, DELETE on /tasks   │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│          SQLAlchemy ORM (models.py)                 │
│  ┌─────────────────────────────────────────────┐   │
│  │  Task model (id, title, description, done)  │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────┐
│              SQLite Database                        │
│              (tasks.db file)                        │
└─────────────────────────────────────────────────────┘
```

---

## Extension Roadmap

### Phase 1: Features (1–2 weeks)

**Priority 1:**
- [ ] User accounts (sign up, login, JWT tokens)
- [ ] Per-user task lists
- [ ] Task tags and search

**Priority 2:**
- [ ] Due dates and reminders
- [ ] Task priority and sorting
- [ ] Recurring tasks

### Phase 2: Quality (1–2 weeks)

**Backend:**
- [ ] Unit tests (pytest) for all endpoints
- [ ] Input validation and error handling
- [ ] Rate limiting (Flask-Limiter)
- [ ] Logging (Python logging module)

**Frontend:**
- [ ] Jest tests for React components
- [ ] End-to-end tests (Cypress)
- [ ] CI/CD pipeline (GitHub Actions)

### Phase 3: Operations (1–2 weeks)

- [ ] Dockerfile and docker-compose.yml
- [ ] Database migrations (Alembic)
- [ ] Environment variable management (.env)
- [ ] Monitoring and error tracking (Sentry)
- [ ] API documentation (Swagger/OpenAPI)

---

## Risks & Mitigations Revisited

| Risk | Severity | Mitigation | Owner |
|------|----------|-----------|-------|
| No authentication | HIGH | Add JWT in Phase 1 | Backend team |
| SQLite concurrency | MEDIUM | Use with single writer; migrate to PostgreSQL if needed | DevOps |
| No input validation | HIGH | Add Marshmallow or Pydantic schemas | Backend team |
| Static HTML maintained separately | MEDIUM | Keep static HTML minimal; test both clients with same API | Frontend team |
| No monitoring/logging | MEDIUM | Add Python logging and Sentry in Phase 2 | DevOps |

---

## Lessons Learned (AI-Assisted Development)

1. **AI accelerates scaffolding:** Project setup was 10x faster with code generation
2. **Guidance files prevent drift:** Explicit rules help AI and humans stay aligned
3. **Simplicity beats cleverness:** A 200-line Flask app beats a 2000-line over-engineered monolith
4. **Test early, test often:** Even without tests, the code is structured for testing
5. **Document decisions, not code:** Comments explaining *why* beat line-by-line code walkthroughs

---

## References

- Flask: https://flask.palletsprojects.com
- SQLAlchemy: https://www.sqlalchemy.org
- Flask-CORS: https://flask-cors.readthedocs.io
- React: https://react.dev
- SQLite: https://www.sqlite.org

---

**Document version:** 1.0  
**Last updated:** 2026-02-19  
**Maintainers:** WLE Project Team