# Lock-In | Fitness Tracker Frontend

[![Frontend tests](https://github.com/Anmolkhadka797/Lockin/actions/workflows/frontend-tests.yml/badge.svg)](https://github.com/Anmolkhadka797/Lockin/actions/workflows/frontend-tests.yml)

[Open the live frontend demo](https://anmolkhadka797.github.io/Lockin/) — use fictional data only.

A responsive calorie and fitness tracker built with HTML, CSS, and JavaScript modules, no framework. Sign up, set a personalized calorie goal, log meals, macros, steps, and workouts by day, and follow your daily progress on a dashboard.

> **Project scope:** This repository is the web frontend prototype for a Computer Science capstone team project. It uses demonstration data and browser storage; the standalone frontend is not a production authentication or backend deployment.

## Highlights

- Login and signup with validation, loading and error states, and a demo session guard
- Calorie-goal calculator (Mifflin–St Jeor) with metric and imperial units
- Dashboard with daily calories, macro progress, steps, meals, and workouts
- Date-selectable food and step journal saved per user across reloads
- Modular components (`components/`) and centralized config and API layers (`js/config.js`, `js/api.js`)
- Accessible, responsive layout with keyboard focus and reduced-motion support
- Unit tests for calculations, nutrition totals, and workouts, plus Playwright browser tests

**Tech stack:** HTML5, CSS3, JavaScript (ES modules), Node.js test scripts, Playwright

## About this repository

This repository contains the web frontend. The team's separate backend foundation is in `Jordster07/LockIn`; it has not been integrated with this demo yet. Use the frontend review checklist and backend handoff documents here when bringing the two projects together.

## Completed

- Responsive demo email login with validation, password visibility, remember-me, loading, error, and success states
- New-user registration flow with validation and calculator onboarding
- Google Identity Services integration ready for a Google Web Client ID
- Demo session route guard and working local logout (not a security boundary)
- Personalized dashboard greeting and optional Google profile photo
- Daily calorie totals and animated energy avatar
- Empty journals for new users, removable quick-calorie entries, and per-user goals
- Date-selectable food and manual-step journals, preserved across reloads
- Saved profile editing through Profile & goal
- Working Mifflin–St Jeor calorie-goal calculator with metric and imperial units
- Macronutrient progress, steps, meals, and workout components
- Mock development data isolated in `js/mock-data.js`
- Backend URL and mode centralized in `js/config.js`
- Network requests centralized in `js/api.js`
- Responsive navigation, keyboard focus, semantic HTML, and reduced-motion support

Food search, serving selection, reusable custom foods, and workout entry/history work in demo mode. Secure backend authentication, database persistence, password recovery, barcode lookup, and live food catalog search require backend or external API integration.

## Run locally

From the folder containing `index.html`, run `python3 -m http.server 5500`.

Open <http://localhost:5500/index.html>.

Demo credentials can be any valid email and a password containing at least eight characters:

```text
alex@example.com
lockin123
```

Never open the HTML through a `file:///` address. JavaScript modules require a local web server.

## Important files

- `index.html`: login page
- `signup.html`: account creation and calculator onboarding
- `dashboard.html`: dashboard shell
- `css/`: visual design and responsive layouts
- `components/`: independent dashboard rendering components
- `js/login.js`: login page behavior
- `js/auth.js`: temporary session handling and future Google/backend boundary
- `js/dashboard.js`: dashboard orchestration
- `js/api.js`: backend requests
- `js/config.js`: backend URL, mock mode, and Google Client ID
- `js/mock-data.js`: temporary sample data

See `BACKEND-HANDOFF.md` before backend integration and `GOOGLE-OAUTH-SETUP.md` for Google setup.

## Team integration

The working frontend uses `useMockData: true` in `js/config.js`. It stores demonstration entries in browser storage. The FastAPI backend has a live Supabase connection, but this frontend has not been tested against its real auth and tracking endpoints yet. Keep mock mode on until each endpoint and response body has been checked with the backend team.

`js/api.js` has proposed fetch functions for login, registration, Google login, session, logout, dashboard, and calorie-goal saving. Only the login/registration/Google forms currently call their adapters when mock mode is disabled. Dashboard, profile, food, steps, workouts, route checks, and logout still need integration. Changing the flag alone does NOT make this production-ready. Agree on the FastAPI address, response bodies, authentication approach, and cookie/CORS settings with the backend team first.

Local development: serve this folder on port 5500, run FastAPI on its agreed port, then test a new-user signup, login, dashboard read, food mutation, and logout with two separate users. Production auth must be verified on the backend; the current route guard is only a frontend convenience.

## Demo limitations and data

Use fictional data only. Demo passwords are never stored or verified: any eight-character password passes. Browser profiles are not secure accounts. Different demo emails have separate journals, but anyone with browser access can inspect local data.

Nutrition and goals now use user-scoped `lockin-v2-*` keys. Older sample nutrition/global goals are intentionally not imported because they mixed sample totals and users; existing old keys are left untouched. Custom-food and workout keys remain compatible. Clearing site data removes local records. Macro targets and the 10,000-step target are demo defaults, not personalized recommendations. Calorie calculations are estimates, not medical advice.

Barcode scanning/lookup, password recovery, live food search, server authentication, and cross-device sync are not implemented. This is a responsive website, not a packaged Flutter/native app.

## Verification

- `node tests/nutrition-tests.mjs` checks totals, validation, dates, and key isolation.
- Existing calculator and workout tests are in `tests/` (CLI scripts use JavaScriptCore's `print`).
- `tests/frontend-browser.mjs` exercises the UI with Playwright in a fresh browser context. Install Playwright and its Chromium browser in your test environment, start a server, then run `LOCKIN_TEST_URL=http://localhost:5500 node tests/frontend-browser.mjs`. Optionally set `LOCKIN_BROWSER_PATH` to an installed Chrome executable.
- See `FRONTEND-ACCEPTANCE.md` for the team walkthrough and integration checklist.
