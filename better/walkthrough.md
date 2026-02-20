# WLE Task Manager — 10–15 Minute Walkthrough

**Presenter notes and slides for the 10–15 minute technical walkthrough.**

---

## Slide 1: Project Overview (1 min)

**Title:** WLE Task Manager — A Full-Stack CRUD Application

**Key points:**
- **Problem:** Simple task management app to demonstrate modern full-stack development
- **Users:** Developers learning best practices in Flask, React, and SQLite
- **Outcome:** A working CRUD application showcasing clean architecture and AI-assisted development

**Speaker notes:**
"Today we're presenting WLE Task Manager, a small but complete full-stack application. The goal was to build a functional task manager with a clean separation of concerns between backend API and frontend UI."

---

## Slide 2: Technical Stack (1 min)

**Title:** Technology Choices

| Layer | Technology | Why |
|-------|-----------|-----|
| Backend | Flask (Python) | Lightweight, excellent for APIs |
| Database | SQLite | Zero setup, file-based, ideal for local dev |
| Frontend | React (dev) / HTML+JS (static) | React for development; plain HTML as production fallback |
| Deployment | Docker-ready (future) | Containerization for portability |

**Speaker notes:**
"We chose Flask for its simplicity and Python's readability. SQLite eliminates database setup friction—no PostgreSQL or MySQL config needed. React handles development workflows, but we ship a static HTML fallback for environments without Node, ensuring the app runs anywhere."

---

## Slide 3: Project Structure (2 min)

**Title:** Repository Layout

```
better/
├── backend/
│   ├── app.py           # Flask API + static file serving
│   ├── models.py        # SQLAlchemy Task model
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.js       # React component (dev mode)
│   │   └── index.js     # React entry point
│   ├── dist/
│   │   └── index.html   # Static client (production fallback)
│   └── package.json     # Node dependencies
├── .github/
│   └── copilot-instructions.md  # AI guidance rules
├── .gitignore
├── start.ps1            # Windows startup script
├── README.md
├── WALKTHROUGH.md       # This file (detailed presentation)
├── agents.md            # Agent documentation
├── claude.md            # Claude usage guidelines
├── prompting_rules.md   # Prompt engineering best practices
├── constraints.md       # Project constraints
├── coding_standards.md  # Code style guide
└── tech_decisions.md    # Architecture rationale
```

**Speaker notes:**
"The backend is a single `app.py` file—no MVC boilerplate if not needed. `models.py` keeps the data layer separate. The frontend has two versions: a React dev app under `src/` and a static fallback under `dist/`. All AI guidance files live in the root for easy access during development."

---

## Slide 4: Backend API (2 min)

**Title:** Flask API Endpoints

**Endpoints:**
- `GET /tasks` — List all tasks
- `POST /tasks` — Create a new task
- `PUT /tasks/<id>` — Update a task (title, description, completed status)
- `DELETE /tasks/<id>` — Delete a task

**Key implementation:**
- Flask-SQLAlchemy for ORM
- Flask-CORS for cross-origin requests
- SQLite database with auto-initialization on startup
- Serves static frontend if `frontend/dist/index.html` exists

**Code snippet:**
```python
@app.route('/tasks', methods=['GET'])
def get_tasks():
    tasks = Task.query.all()
    return jsonify([{
        'id': t.id, 'title': t.title, 
        'description': t.description, 'completed': t.completed
    } for t in tasks])
```

**Speaker notes:**
"The API is RESTful and simple—four endpoints handle all CRUD operations. We use Flask-SQLAlchemy for the ORM and Flask-CORS to let the React frontend on a different port communicate with the backend. Notice that `app.py` also serves static files; this is crucial for our production fallback."

---

## Slide 5: Frontend (2 min)

**Title:** Dual Frontend Strategy

**React (Development):**
- Modern component-based UI
- Hot reload with `npm start`
- Build tooling via create-react-app
- Target: `frontend/src/App.js`

**Static HTML (Production):**
- Vanilla JavaScript
- Zero dependencies (no Node needed)
- Pre-built, served directly by Flask
- Target: `frontend/dist/index.html`

**Both implementations:**
- Fetch API calls to the same backend endpoints
- Checkbox to mark tasks complete
- Delete button for removal
- Add form for task creation

**Speaker notes:**
"We provide two frontends for flexibility. In development, engineers use React and npm for a faster feedback loop. In production or low-resource environments, we ship the static HTML fallback. Both talk to the same API, so the backend doesn't need to change. This also demonstrates the value of clean API design—clients are interchangeable."

---

## Slide 6: AI Usage (2–3 min)

**Title:** How AI Accelerated Development

**What AI did:**
1. **Scaffolding** — Generated project structure and folder layout
2. **Code generation** — Flask endpoints, models, React components
3. **Documentation** — Guidance files (claude.md, agents.md, prompting_rules.md)
4. **Architecture** — Proposed dual-frontend strategy and static fallback
5. **Debugging** — Quick fixes for import errors and configuration

**AI guidance files (committed to repo):**
- `claude.md` — When and how to use Claude
- `agents.md` — Custom agent workflows (e.g., `dev-agent`, `test-agent`)
- `prompting_rules.md` — How to ask the AI for code changes
- `constraints.md` — Project guardrails (no secrets, minimal deps, etc.)
- `coding_standards.md` — Style, component size, testing expectations

**Speaker notes:**
"AI acted as a pair programmer. Rather than writing boilerplate, we focused on architecture and testing. The guidance files encode our conventions so anyone (human or AI) working on the project follows the same rules. This is critical for maintainability."

---

## Slide 7: Risks & Mitigations (2 min)

**Title:** Known Issues and How to Fix Them

| Risk | Impact | Mitigation |
|------|--------|-----------|
| No authentication | Anyone can create/delete tasks | Add JWT tokens; require `Authorization` header |
| No input validation | SQL injection, XSS | Validate title length (1–100 chars), sanitize HTML |
| No rate limiting | Denial of service | Use `Flask-Limiter` or reverse proxy (nginx) |
| No HTTPS | Man-in-the-middle attacks | Deploy behind TLS terminator (nginx, ALB) |
| Static files served by Flask | Slow in production | Use nginx or CDN to serve static content |
| SQLite in production | Poor concurrency | Migrate to PostgreSQL for team use |

**Speaker notes:**
"This is a demo app, not production-ready. Real deployments need authentication (e.g., JWT), input validation, rate limiting, and HTTPS. For data, we'd switch to PostgreSQL if multiple users access the same database concurrently. The good news: starting from this codebase, adding these features is straightforward."

---

## Slide 8: Extension Approach (2–3 min)

**Title:** How to Grow This Application

**Phase 1 — Features (1–2 weeks):**
- User accounts (sign up / login)
- Task tags and categories
- Due dates and recurring tasks
- Task search and filtering
- Collaborative lists (share with others)

**Phase 2 — Quality (1–2 weeks):**
- Unit tests (pytest for backend, Jest for React)
- Integration tests (API + DB)
- End-to-end tests (Cypress or Playwright)
- CI/CD pipeline (GitHub Actions)

**Phase 3 — Operations (1–2 weeks):**
- Dockerize services (Dockerfile + docker-compose)
- Database migrations (Alembic)
- Logging and monitoring (ELK stack or Datadog)
- API versioning and deprecation strategy

**Architecture evolution:**
```
Monolith (now)
    ↓
Monolith + tests + CI/CD (Phase 2)
    ↓
Containerized monolith (Phase 3)
    ↓
Microservices (future: auth service, task service, etc.)
```

**Speaker notes:**
"We're starting lean. Phase 1 adds useful features without restructuring. Phase 2 hardens the code through testing and automation. Phase 3 prepares for scale. We don't microservice prematurely—one cohesive codebase is easier to reason about and deploy than fragmented services."

---

## Slide 9: Demo (2–3 min)

**Title:** Live Walkthrough

**Setup:**
1. Backend is running on `http://localhost:5000`
2. Static frontend is served from `frontend/dist/index.html`

**Live demo steps:**
1. Open http://localhost:5000 in browser
2. Add a task ("Buy milk", "Finish report", etc.)
3. Check off a task (notice strikethrough)
4. Delete a task (notice refresh)
5. Open browser DevTools → Network tab to show API calls
6. Demonstrate that each action hits `/tasks` or `/tasks/<id>`

**Speaker notes:**
"Let me walk through the app. [Add task.] Notice the task appears instantly—the frontend is handling the add request. [Check a task.] The checkbox sends a PUT request to update the completed flag. [Delete.] The backend removes it and the frontend re-fetches the list. You can see all API calls in the Network tab. This is clean separation: frontend talks REST, backend handles state."

---

## Slide 10: Testing & Quality (1 min)

**Title:** Test Coverage (Future)

**What we'd test:**
- **Backend (pytest):**
  - `test_get_tasks()` — Verify list endpoint
  - `test_create_task()` — Verify POST creates a task
  - `test_update_task()` — Verify PUT modifies a task
  - `test_delete_task()` — Verify DELETE removes a task
  - `test_invalid_input()` — Verify validation rejects bad data

- **Frontend (Jest/React Testing Library):**
  - Component rendering
  - User interactions (click, type)
  - API integration

**Current state:** No tests yet (framework is ready).

**Speaker notes:**
"We've set up the app to be testable. The API is simple and stateless. The React component is a functional component with hooks—easy to test with React Testing Library. Tests are not included in this demo to keep the scope tight, but they're the first thing I'd add before shipping."

---

## Slide 11: Deployment (1 min)

**Title:** How to Deploy

**Option A — Static fallback (no Node):**
```bash
python backend/app.py
# Visit http://localhost:5000
```

**Option B — Docker (recommended):**
```bash
docker-compose up
# Spins up backend + (optional) frontend
```

**Option C — Manual + npm:**
```bash
# Terminal 1: Backend
python backend/app.py

# Terminal 2: Frontend (React dev server)
cd frontend && npm install && npm start
```

**Production checklist:**
- [ ] Set `debug=False` in Flask
- [ ] Use a production WSGI server (Gunicorn, uWSGI)
- [ ] Add authentication (JWT)
- [ ] Add rate limiting
- [ ] Use a reverse proxy (nginx)
- [ ] Enable HTTPS (Let's Encrypt)
- [ ] Migrate to PostgreSQL
- [ ] Set up monitoring and logging

**Speaker notes:**
"Three ways to run the app. The static fallback needs no dependencies—just Python. Docker abstracts the environment, so teammates get the same setup. For teams, the React dev server is best during active development. For production, we'd wrap everything in Docker, add a proper WSGI server, and put nginx in front."

---

## Slide 12: Key Takeaways (1 min)

**Title:** Summary

1. **Clean architecture:** Separate backend API from frontend clients
2. **Fallback strategy:** Always plan for environments without Node/npm
3. **AI as assistant:** Use AI to scaffold and accelerate, but guide the architecture
4. **Documentation:** Encode guidelines (claude.md, agents.md, etc.) so the team stays aligned
5. **Start lean:** Ship features first, optimize and scale later
6. **Test early:** Add tests before they become painful to retrofit

**Speaker notes:**
"The big idea: a small, well-architected codebase beats a large, messy one every time. We used AI to move fast without cutting corners. The dual-frontend approach shows that good API design makes you flexible. And those guidance files? They're how teams and AI systems stay on the same page. Thanks for watching!"

---

## Q&A

**Anticipated questions:**

- **Q: Why not use FastAPI instead of Flask?**  
  A: Both are excellent. Flask is simpler to learn; FastAPI has async and auto-generated docs. For this demo, Flask was enough.

- **Q: How do you handle concurrency in SQLite?**  
  A: SQLite has basic locking but isn't ideal for high concurrency. For a real app, switch to PostgreSQL.

- **Q: Can I run this in Docker?**  
  A: Yes! I can add a Dockerfile + docker-compose.yml if needed.

- **Q: What about environment variables (API keys, DB credentials)?**  
  A: Use a `.env` file (not committed) and `python-dotenv` to load them.

- **Q: How do I scale this to a team?**  
  A: Add authentication, databases, CI/CD, testing, and monitoring. Follow the extension roadmap in Slide 8.

---

## Files to Review

- **Backend logic:** backend/app.py, backend/models.py
- **Frontend (React):** frontend/src/App.js
- **Frontend (static):** frontend/dist/index.html
- **AI guidance:** claude.md, agents.md, prompting_rules.md
- **Architecture:** tech_decisions.md

---

**Total presentation time: 10–15 minutes (adjust based on audience questions and live demo)**
