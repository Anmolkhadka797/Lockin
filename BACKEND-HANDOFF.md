# Lockin backend handoff

## Current frontend status

The current email login and dashboard use browser-only demo sessions and mock data. They demonstrate the interface but are not secure authentication. The backend should become the source of truth for users, sessions, calorie goals, foods, workouts, and daily totals.

The frontend's proposed API base is `http://localhost:3000/api`; this has not been verified against the team's FastAPI skeleton. Agree on the actual address and contracts first. These endpoints are proposals, not a claim that the backend implements them. Keep `useMockData: true` until each feature is connected and tested; disabling it currently switches only the sign-in/registration requests, not dashboard storage or session validation.

## Authentication approach

Use a server-managed session in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie. The frontend already sends `fetch()` requests with `credentials: "include"`. Do not return database credentials, Google client secrets, password hashes, or third-party secrets to the browser.

Passwords must be hashed on the server with a modern password hashing function. The backend must validate all inputs even though the frontend also validates them.

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "Alex",
  "email": "alex@example.com",
  "password": "user-password"
}
```

Success (`201`):

```json
{
  "user": {
    "id": 1,
    "firstName": "Alex",
    "email": "alex@example.com",
    "picture": null
  }
}
```

Possible errors: `400` invalid input, `409` email already registered.

### Email login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alex@example.com",
  "password": "user-password",
  "remember": true
}
```

Success (`200`): same `user` object as registration and an HttpOnly session cookie. Use `401` for invalid credentials without revealing whether the email exists.

### Google login or registration

```http
POST /api/auth/google
Content-Type: application/json

{
  "credential": "GOOGLE_ID_TOKEN"
}
```

Verify the token using Google’s official server library. Validate its signature, `aud`, `iss`, and `exp`. Use Google’s `sub` claim as the stable provider ID. If the provider ID does not exist, create a user; otherwise sign in the existing user. Return the standard `user` object and set the session cookie.

### Current session

```http
GET /api/auth/session
```

Success (`200`):

```json
{
  "user": {
    "id": 1,
    "firstName": "Alex",
    "email": "alex@example.com",
    "picture": "https://example.com/photo.jpg"
  }
}
```

Return `401` when no valid session exists.

### Logout

```http
POST /api/auth/logout
```

Invalidate the server session, clear its cookie, and return `204`.

### Password recovery

```http
POST /api/auth/forgot-password

{ "email": "alex@example.com" }
```

Always return a neutral success message so attackers cannot discover registered emails. Send a short-lived, single-use reset link through the backend email service.

## Dashboard

```http
GET /api/dashboard?date=2026-08-31
```

Success (`200`):

```json
{
  "user": { "id": 1, "firstName": "Alex", "picture": null },
  "date": "2026-08-31",
  "calories": { "goal": 2200, "consumed": 1500 },
  "macros": {
    "protein": { "consumed": 95, "goal": 150 },
    "carbohydrates": { "consumed": 180, "goal": 250 },
    "fat": { "consumed": 52, "goal": 70 }
  },
  "steps": { "current": 6400, "goal": 10000 },
  "foods": [
    {
      "id": 1,
      "name": "Greek yogurt and berries",
      "meal": "Breakfast",
      "calories": 310,
      "protein": 24,
      "carbohydrates": 38,
      "fat": 7
    }
  ],
  "workouts": [
    {
      "id": 1,
      "name": "Running",
      "durationMinutes": 30,
      "caloriesBurned": 280
    }
  ]
}
```

The backend should calculate daily totals from food/workout records rather than accepting totals supplied by the browser.

## Calorie goal

```http
PUT /api/calorie-goal
Content-Type: application/json

{
  "age": 24,
  "sex": "male",
  "heightCm": 178,
  "weightKg": 78,
  "activityLevel": "moderately_active",
  "goal": "maintain",
  "targetCalories": 2450
}
```

The backend should independently validate the profile and recalculate the target before saving it.

## Food entries

```http
POST /api/foods

{
  "date": "2026-08-31",
  "name": "Greek yogurt and berries",
  "meal": "Breakfast",
  "calories": 310,
  "protein": 24,
  "carbohydrates": 38,
  "fat": 7
}
```

Return the created food with its database `id` using status `201`. Also provide:

- `PATCH /api/foods/:id`
- `DELETE /api/foods/:id` returning `204`

Ensure users can modify only their own entries.

## Workout entries

```http
POST /api/workouts

{
  "date": "2026-08-31",
  "name": "Running",
  "durationMinutes": 30,
  "caloriesBurned": 280
}
```

Return the created workout with its database `id` using status `201`. Also provide:

- `PATCH /api/workouts/:id`
- `DELETE /api/workouts/:id` returning `204`

## Integration order

1. Implement sessions and the four authentication endpoints.
2. Replace the demo session functions in `js/auth.js` with API calls.
3. Implement `GET /api/dashboard` and replace local journal loading in `js/dashboard.js` with an API call. New accounts must return empty journals, not sample meals.
4. Implement calorie-goal persistence.
5. Implement food and workout mutations.
6. Registration UI already exists; connect it and implement password-recovery UI/service. Add authenticated live food search, reusable custom-food records, and barcode lookup. Add steps read/write by local calendar date. Agree whether workouts return all history or a selected date.
7. Test CORS, cookies, authorization, validation, and error responses on both localhost and the deployed origin.

Frontend workflow modules: `js/nutrition.js` contains pure totals/validation helpers; `js/dashboard.js` owns local foods and steps; `js/calculator.js` owns profile/goal storage; `js/workouts.js` owns history (name, date, durationMinutes, optional sets, reps, weightKg). Use the logged-in backend identity for authorization, never a client-supplied user ID. Recompute food totals on the server and return consistent records/totals. Call the session endpoint on protected-page load and revoke the server session during logout; the current local guard/logout is demo-only.

## CORS for separate local servers

If the frontend runs at `http://localhost:5500` and the backend at `http://localhost:3000`, allow exactly the frontend origin and enable credentials. Do not use `Access-Control-Allow-Origin: *` with authenticated cookie requests.
