# Frontend handoff checklist

## Demonstrate the local frontend

1. Serve this folder over HTTP and open `index.html`. Use fictional information.
2. Create an account through Sign up; mismatched passwords should show a field error.
3. Enter height, weight, age, activity and goal. Calculate, then apply the estimate.
4. Confirm the new dashboard starts with zero foods and steps, not someone else's sample data.
5. Add rice from the sample catalog; choose two servings to verify scaling. Remove it and verify totals decrease.
6. Create a custom food. Negative macros must show an error. Valid entries appear in search after a reload.
7. Add 420 quick calories. Confirm the avatar fills and a removable entry appears in the journal. Quick calories do not estimate macros.
8. Save manual steps. Reload and confirm the value remains.
9. Select an earlier date. That date has its own food/step journal. Workouts show recent history across dates.
10. Add and remove a workout with optional sets/reps/weight.
11. Open Profile & goal. Saved measurements should be prefilled. Edit, recalculate and save.
12. Log out; sign in with another demo email. Verify its journal and goal are separate.
13. Repeat on a narrow mobile screen, using the Menu button. Use Tab/Escape in dialogs and arrow keys in food tabs.

## Verified in this revision

Automated Chrome flows cover signup/onboarding, empty new-user state, quick calories/removal, food search, custom-food errors/save, daily history, steps/reload, workout add/remove, profile prefill, logout, user isolation and mobile overflow. Pure tests cover calorie calculations, workout validation, and nutrition totals/validation. No tests were run against the team's private backend.

## Before calling this a production app

- Agree on API contracts and connect all journals/profile mutations and reads.
- Implement verified Google/email authentication, server session checks/logout, password reset and authorization.
- Replace sample catalog with nutrition search; implement camera barcode scanning and lookup with a manual fallback.
- Add database-backed custom foods and cross-device persistence.
- Validate product-specific calorie/macro policies with an appropriate domain expert.
- Test deployed HTTPS, accessibility with assistive technology, and real iOS/Android browsers.

AI assistant and health imports are future stretch features. Do not send database credentials or Supabase service-role keys to the frontend.
