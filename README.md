# Vistula Task Manager Extended

Task manager with a **Java 21 / Spring Boot REST API**, PostgreSQL persistence, and a responsive HTML/CSS/JavaScript frontend. The backend supports Neon PostgreSQL, including the `DATABASE_URL` format commonly provided by Neon integrations in Vercel.

## Run locally

Requirements: JDK 21 and PostgreSQL (Neon works as well).

1. Run [`database.sql`](database.sql) against your Neon database, or let Hibernate create/update the schema on an empty database.
2. Set `DATABASE_URL` to the Neon connection URI. You can copy [`.env.example`](.env.example) as a reminder, but Spring Boot does not load `.env` automatically; set the environment variable in your terminal or IDE.
3. Start Spring Boot:

```powershell
$env:DATABASE_URL = 'postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require'
./gradlew.bat bootRun
```

Then open `http://localhost:8080`. Gradle copies the HTML, CSS and JavaScript files into Spring's static resources, so the app and Java API run on the same origin. On macOS/Linux use `./gradlew bootRun`.

### Run the complete app with Docker Compose

The root `.env` file must define `DATABASE_URL` and the database password (`POSTGRES_PASSWORD`, or `NEON_DATABASE_PASSWORD`). For a JDBC URL without credentials, also set `NEON_DATABASE_USER`. The `.env.example` shows the names. Start the Java API and its bundled frontend with:

```sh
docker compose up --build
```

Open `http://localhost:8080`. Stop it with `Ctrl+C`, or run `docker compose down`. The Java container reads the database URL from the host `.env`; `.dockerignore` keeps that file out of the image.

The Java container passes `NEON_DATABASE_USER` and `NEON_DATABASE_PASSWORD` into Spring's PostgreSQL connection. If `DATABASE_URL` is a standard `postgresql://user:password@host/db` URI, Java reads the credentials from it. If it is a JDBC URL without credentials, provide the username and password separately in `.env`.

## Neon through Vercel

Neon is the PostgreSQL database; the task API itself is Java and must run on a Java-compatible host. If you connect Neon to a Vercel project, use the generated `DATABASE_URL` value as an environment variable on the Java API host as well. Vercel can host the static frontend, but it does not run this Spring Boot API. For a separate frontend/API deployment, change `apiBaseUrl` in [`config.json`](config.json) to the Java API base URL (for example `https://your-java-api.example.com/api/v1`) and allow the frontend's origin in `CORS_ALLOWED_ORIGINS` on the Java server.

The Neon database URL is read only by Java server configuration and is never included in frontend assets. Do not commit credentials.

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
