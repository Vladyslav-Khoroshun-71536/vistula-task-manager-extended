# Vistula Task Manager Extended

Task manager with a **Java 21 / Spring Boot REST API**, PostgreSQL persistence, and a responsive HTML/CSS/JavaScript frontend.

## Run locally

Requirements: JDK 21 and PostgreSQL.

1. Create a PostgreSQL database (for example `jajakoob`) and optionally run [`database.sql`](database.sql) against it (Hibernate also creates/updates the schema automatically on startup).
2. Set the PostgreSQL environment variables (`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`) or standard Spring Boot datasource variables (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`). See [`.env.example`](.env.example).
3. Start Spring Boot:

```powershell
$env:POSTGRES_HOST = 'localhost'
$env:POSTGRES_PORT = '5432'
$env:POSTGRES_DB = 'jajakoob'
$env:POSTGRES_USER = 'jajakoob'
$env:POSTGRES_PASSWORD = 'your_password'
./gradlew.bat bootRun
```

Then open `http://localhost:8080`. Gradle copies the HTML, CSS and JavaScript files into Spring's static resources, so the app and Java API run on the same origin. On macOS/Linux use `./gradlew bootRun`.

### Run the complete app with Docker Compose

Create a `.env` file in the project root (see [`.env.example`](.env.example)) with at least `POSTGRES_PASSWORD` (and optionally `POSTGRES_USER`, `POSTGRES_DB`, or `SPRING_DATASOURCE_URL` if connecting to an external PostgreSQL server). Start both PostgreSQL and the Java API with:

```sh
docker compose up --build
```

Open `http://localhost:8080`. Stop it with `Ctrl+C`, or run `docker compose down`. The `postgres` container initializes the schema and default categories from [`database.sql`](database.sql) on first startup, and `.dockerignore` keeps `.env` out of the image.

## Deployment

The task API is a Java Spring Boot application backed by PostgreSQL. For a separate frontend/API deployment, change `apiBaseUrl` in [`config.json`](config.json) to the Java API base URL (for example `https://your-java-api.example.com/api/v1`) and allow the frontend's origin in `CORS_ALLOWED_ORIGINS` on the Java server.

Database credentials are read only by Java server configuration and are never included in frontend assets. Do not commit `.env` or credentials.

## Database structure

`categories` has a generated `BIGINT` primary key and a required unique name. `tasks` has a generated primary key, required title, optional description, completion flag defaulting to false, creation time, and nullable `category_id`. The foreign key `tasks.category_id → categories.id` makes this a one-to-many relationship: one category can have many tasks. Deleting a category sets its tasks' category to `NULL`.

## Java REST API

Base URL: `http://localhost:8080/api/v1`

| Method | Route | Description |
|---|---|---|
| GET | `/categories` | List categories |
| POST | `/categories` | Create category (`{"name":"Research"}`) |
| GET | `/tasks` | List tasks with category name |
| GET | `/tasks?category_id=1` | Filter by category |
| GET | `/tasks?completed=false` | Filter by completion |
| GET | `/tasks?category_id=1&completed=false` | Combine filters |
| POST | `/tasks` | Create task (`title`, `description`, `category_id`) |
| PATCH | `/tasks?id=1` | Update task fields, including category |
| DELETE | `/tasks?id=1` | Delete task |

Examples:

```sh
curl http://localhost:8080/api/v1/categories
curl 'http://localhost:8080/api/v1/tasks?category_id=1&completed=false'
curl -X POST http://localhost:8080/api/v1/tasks -H 'Content-Type: application/json' \
  -d '{"title":"Prepare presentation","description":"Draft slides","category_id":1}'
curl -X PATCH 'http://localhost:8080/api/v1/tasks?id=1' -H 'Content-Type: application/json' \
  -d '{"completed":true,"category_id":2}'
```

The Java response includes `category_id` and `category_name`. CORS origins can be configured through `CORS_ALLOWED_ORIGINS` as a comma-separated list.

## Pages and assignment details

- `/` — task CRUD, categories, and filters.
- `/statistics.html` — live totals, completion percentage, and tasks per category.
- `/info.json` — public application information.
- Student ID: **REPLACE_WITH_STUDENT_ID**
- Deployed application: **Add your deployed URL**
- Merged PR (statistics page): **Add GitHub PR URL**
- Merged PR (partner repository contribution): **Add GitHub PR URL**

Replace the student ID placeholders and add real deployment and Pull Request links before submission.
