FROM php:8.2-fpm

WORKDIR /var/www/html

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    postgresql-client \
    libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql mbstring exif pcntl bcmath gd

# Install Redis extension
RUN apt-get install -y redis-tools \
    && pecl install redis \
    && docker-php-ext-enable redis

# Install Composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Install Node.js and npm
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && apt-get install -y nodejs

# Copy project files
COPY . .

# Fix postcss config - delete js version if cjs exists
RUN if [ -f postcss.config.cjs ]; then rm -f postcss.config.js; fi

# Install PHP dependencies
RUN composer install

# Install Node dependencies
RUN npm install --legacy-peer-deps

# Build assets
RUN npm run build

EXPOSE 9000

CMD ["php-fpm"]
