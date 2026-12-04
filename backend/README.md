# Backend

## Docker sail config

For production database connection, sail requires the `sqlsrv` php extension to be added.
In `/vendor/laravel/sail/runtimes/8.1/` (or whichever other location you set in `docker-compose.yml` for the laravel image), add:

```
    # Add Microsoft package repository and ODBC driver installation
    && curl https://packages.microsoft.com/keys/microsoft.asc | apt-key add - \
    && curl https://packages.microsoft.com/config/ubuntu/22.04/prod.list > /etc/apt/sources.list.d/mssql-release.list \
    && apt-get update \
    && ACCEPT_EULA=Y apt-get install -y msodbcsql18 mssql-tools18 unixodbc-dev \
    && apt-get install -y php8.1-odbc tdsodbc \
    && pecl install sqlsrv pdo_sqlsrv \
    # Enable sqlsrv and pdo_sqlsrv extensions manually for PHP 8.1
    && echo "extension=sqlsrv.so" > /etc/php/8.1/cli/conf.d/20-sqlsrv.ini \
    && echo "extension=pdo_sqlsrv.so" > /etc/php/8.1/cli/conf.d/20-pdo_sqlsrv.ini \
```

## Database Seeding

In this project, a production MSSQL Server database was migrated to MySQL. For example, db schema updates were made for safety and consistency. i.e price converted from string to float, and images stored in filesystem rather than as binary directly in db.

For that reason, running `sail artisan db:seed` would not execute due to data types mismatch. Temporarily, the seeding command is called within a migration to avoid issues, though this is not ideal. If you have issues when running migrations and seeding, run:

```bash
sail artisan migrate:fresh
sail artisan migrate:rollback --step=X # Where X corresponds to reach 2021_10_27_065328_create_comments_table.php
sail artisan db:seed
sail artisan migrate
```

This way, migrations do not interfere with the seeding process.
