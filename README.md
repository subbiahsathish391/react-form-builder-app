# Form Builder

Form builder app with a React SPA and a Laravel API.

## Features
- Create and manage forms
- Publish forms and collect responses
- Authentication and localization

## Stack
- Laravel, PostgreSQL, Sanctum
- React, Vite, Tailwind
- Docker (Nginx + Redis)

## Quick start (Docker)
1. Copy env file:
	- `cp .env.example .env`
2. Start containers:
	- `docker-compose up -d`
3. Install dependencies:
	- `docker-compose exec app bash setup.sh`
4. Run migrations:
	- `docker-compose exec app php artisan migrate`
5. Build assets:
	- `docker-compose exec app npm run build`

App: http://localhost

## Development
- Watch assets: `docker-compose exec app npm run dev`
- Tests: `docker-compose exec app composer test`
- Format: `docker-compose exec app composer pint`
- Refactor: `docker-compose exec app composer rector`

## Production
1. Create .env.production (copy .env.example and update values for production).
2. Build and run:
	- `docker-compose -f docker-compose.prod.yml up -d --build`
3. Run migrations:
	- `docker-compose -f docker-compose.prod.yml exec app php artisan migrate --force`

## API (summary)
Bearer token required for all endpoints except public form submission.
- `GET /api/forms`
- `POST /api/forms`
- `PUT /api/forms/{id}`
- `DELETE /api/forms/{id}`
- `POST /api/forms/{id}/submit` (public)

## Author
Sathishkumar
