# Workout logging milestone

The dashboard's Add workout button opens a keyboard-accessible dialog. Users record exercise, date, duration, optional sets/reps, and weight in kilograms. History sorts newest date first. Entries can be removed and are saved per demo user in localStorage. No calories-burned estimate is inferred from sets or duration.

Run the existing local server, log in, choose Add workout, save an entry, refresh, and remove it from Recent workouts. Also test Escape to close the dialog and a different demo account to check separate history.

This feature is frontend-only. Future backend integration requires authenticated GET /api/workouts, POST /api/workouts, and DELETE /api/workouts/:id. POST body:

```json
{"name":"Bench press","date":"2026-09-14","durationMinutes":30,"sets":3,"reps":10,"weightKg":40}
```

Optional strength fields may be null. Return 201 with the saved object plus id, GET returns an array of these objects, DELETE returns 204. The server must validate ownership and input. During requests disable submission, display errors without losing inputs, announce successful saves, and show an empty history when the array is empty. Currently local writes are synchronous and storage failures leave existing history intact.

New module: js/workouts.js. Updated: js/dashboard.js, components/workout-list.js. Validation checks: tests/workout-tests.js (JavaScriptCore runner).
