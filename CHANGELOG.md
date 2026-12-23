# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/abdulwahhabkhan/react-compact-ui/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/abdulwahhabkhan/react-compact-ui/releases/tag/v0.1.0
