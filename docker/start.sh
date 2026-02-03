#!/bin/bash
set -e

cd /var/www/html

echo "Setting up Laravel application..."

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

php -v
echo ""
echo "Generating Laravel application key..."
php artisan key:generate --force 2>/dev/null || echo "APP_KEY already set"

echo ""
echo "Running migrations..."
php artisan migrate --force

echo ""
echo "Seeding database..."
php artisan db:seed --force 2>/dev/null || echo "No seeders available"

echo ""
echo "Application setup complete!"
php -S 0.0.0.0:8000 -t public
