FROM composer:2 AS deps
WORKDIR /app
COPY composer.json ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist

FROM php:8.3-fpm-alpine AS app
WORKDIR /var/www/html

# Enable opcache and set minimal production defaults
RUN set -eux; \
    docker-php-ext-enable opcache || true; \
    echo "opcache.enable=1" > /usr/local/etc/php/conf.d/opcache.ini; \
    echo "opcache.validate_timestamps=0" >> /usr/local/etc/php/conf.d/opcache.ini; \
    echo "session.save_path=/tmp" > /usr/local/etc/php/conf.d/session.ini

# Copy app code
COPY src/ /var/www/html/

# Set ownership to non-root user (www-data uid 82 in alpine image)
RUN chown -R www-data:www-data /var/www/html

# Switch to non-root
USER www-data

# Healthcheck: run a quick php one-liner
HEALTHCHECK --interval=15s --timeout=2s --retries=3 CMD php -r "echo 'ok';" >/dev/null 2>&1 || exit 1

# php-fpm listens on 9000 by default
EXPOSE 9000
CMD ["php-fpm"]
