# React Compact UI

A Laravel starter kit with a compact, dense dashboard UI, built on Laravel 13, Inertia v3, React 19, TypeScript and Tailwind CSS.

## Features

- Compact dashboard with charts, plus an invoices page with search, filters, sorting and pagination that are kept in the URL.
- Switch between a side menu and a top menu from the user menu.
- Authentication with Laravel Fortify: login, registration, password reset, email verification, two-factor authentication and passkeys.
- Profile, security (password, two-factor authentication and passkeys) and appearance settings, with light and dark mode.
- One-click login links for each user on the login page, in the local environment only.
- Typed route helpers for the frontend with Laravel Wayfinder.
- Pest test suite: Feature, Unit, Arch and Browser tests, with 100% code coverage and type coverage enforced by `composer pr:check`.

## Requirements

- PHP 8.4 or newer
- Composer
- Node.js 20.19+, 22.18+ or 24.11+, and npm
- SQLite (default), MySQL, MariaDB or PostgreSQL

## Installation

### With the Laravel installer

```shell
laravel new my-app --using=abdulwahhabkhan/react-compact-ui
```

### With Composer

```shell
composer create-project abdulwahhabkhan/react-compact-ui my-app
```

Both commands create the `.env` file, generate the application key, create the SQLite database and run the migrations.

Then install the frontend dependencies and build the assets:

```shell
cd my-app
npm install
npm run build
```

### From a clone of this repository

```shell
git clone https://github.com/abdulwahhabkhan/react-compact-ui.git my-app
cd my-app
composer run setup
```

`composer run setup` installs the PHP and Node dependencies, creates `.env`, generates the application key, runs the migrations and builds the assets.

## Running the app

Start the development processes, including the Laravel server and the Vite dev server:

```shell
composer run dev
```

Open [http://localhost:8000](http://localhost:8000), then register an account. If you use [Laravel Herd](https://herd.laravel.com), the app is also served at `http://my-app.test`.

## Configuration

- **App name:** set `APP_NAME` in `.env`. The frontend reads it through `VITE_APP_NAME`, so rebuild the assets after changing it.
- **Database:** SQLite is used by default. To use another database, update the `DB_*` values in `.env` and run `php artisan migrate`.
- **Authentication features:** turn Fortify features such as registration, two-factor authentication and passkeys on or off in `config/fortify.php`.

## Testing

Run the whole suite:

```shell
composer test
```

Run the same checks as a pull request: formatting, static analysis, type coverage, code coverage and architecture tests:

```shell
composer pr:check
```

Browser tests use Playwright and load the compiled assets. Before running them for the first time:

```shell
npx playwright install
npm run build
php artisan test --testsuite=Browser
```

Playwright is pinned to the version that `pestphp/pest-plugin-browser` supports. Do not upgrade it on its own.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for what changed in each release.

## License

React Compact UI is open-source software licensed under the [MIT license](LICENSE).
