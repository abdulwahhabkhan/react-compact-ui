# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] - 2026-12-27

### Added

- Password expiry: passwords expire after 90 days by default (`AUTH_PASSWORD_EXPIRES_DAYS`, `0` disables). Users with an expired password are sent to a dedicated change password page that asks for the current password and a confirmed new one before they can continue.
- Users page with a listing and an add/edit modal that loads fresh data each time it opens.
- Friendly error pages for 403, 404, 419, 429, 500 and 503 responses, and a React error boundary.
- App-wide confirm dialog via the `useConfirm` hook.
- Laravel Debugbar as a dev dependency.
- Invoices page now follows the afi-wholesale design: icon page header, borderless filter row, a rounded card with frozen columns, and a numbered pagination bar with a sliding highlight.
- Entrance animations for the page header, filters, body, table rows and pagination bar.
- `BaseModel` helpers copied from afi-wholesale: `qName`, `tName`, `morphClass`, `modelCacheKey` and the `filterWhere`, `filterDate`, `filterContain`, `filterStartWith` and `filterEndWith` query scopes.
- App footer at the end of scrolling pages.

### Changed

- Settings are now a tabbed layout with icon tabs, card sections, a theme picker with previews, and a danger-styled delete account card.
- New animated landing page.

## [0.2.1] - 2026-12-23

### Added

- README with installation steps for the Laravel installer (`laravel new --using`), Composer `create-project` and a clone, plus running, configuration and testing.
- MIT `LICENSE` file.

### Changed

- Package description and keywords in `composer.json` now describe the starter kit instead of the default Laravel skeleton.

## [0.2.0] - 2026-12-23

### Added

- Invoice number search on the invoices page, which ignores case and dashes.
- Invoice filters (search, status, customer, sort and page) are kept in the URL, so they survive a reload and can be shared.
- Labelled filter chips on the invoices page, with an accent border on active filters and a Clear filters button.
- `Page`, `PageHeader`, `PageFilters` and `PageBody` components that every page body now uses.
- One-click login links for each user on the login page, in the local environment only (`spatie/laravel-login-link`).
- Tests for production password rules, forced HTTPS, and the two-factor and passkey rate limiters.

### Changed

- Top menu user button shows the avatar and name, and the user menu has a larger header with name and email.
- Shared `UserAvatar` with a ring and initials fallback across the top menu, user menu and sidebar.
- Sidebar collapse control moved into the sidebar footer; the top toggle row now shows on mobile only.
- Sidebar user row shows name and email, and the avatar no longer clips when collapsed.

### Removed

- Breadcrumbs.

### Fixed

- Missing parameter type on the passkey list closure in `SecurityController`, so type coverage reaches 100%.

## [0.1.0] - 2026-12-23

First release of React Compact UI, a Laravel 13 + Inertia v3 + React starter with a compact dashboard design.

### Added

- Compact dashboard UI design and an invoices page.
- Fortify authentication: login, registration, two-factor authentication, and profile and security settings.
- `EssentialsServiceProvider`, registered in `bootstrap/providers.php`.
- Base model and factory stubs for Eloquent models.
- Pest Arch and Browser test suites, alongside the existing Feature and Unit suites.
- Pest browser testing (`pestphp/pest-plugin-browser`) with Playwright pinned to 1.63.0.
- Type coverage (`pestphp/pest-plugin-type-coverage`) and the `test:type-coverage`, `test:coverage`, `test:arch` and `pr:check` Composer scripts.
- Shared test setup: Feature and Browser tests use `RefreshDatabase` and fail on stray HTTP requests and processes.

### Changed

- Project renamed to `abdulwahhabkhan/react-compact-ui` in `composer.json`.
- Code refactored for readability and consistency.

### Notes

- Browser tests load compiled assets, so run `npm run build` before running them.

[Unreleased]: https://github.com/abdulwahhabkhan/react-compact-ui/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/abdulwahhabkhan/react-compact-ui/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/abdulwahhabkhan/react-compact-ui/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/abdulwahhabkhan/react-compact-ui/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/abdulwahhabkhan/react-compact-ui/releases/tag/v0.1.0
