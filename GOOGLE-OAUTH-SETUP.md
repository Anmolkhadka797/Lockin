# Google Sign-In setup

The code is ready, but Google requires a Web Client ID that identifies your Lockin application.

## 1. Create the client ID

1. Open the Google Cloud Console: <https://console.cloud.google.com/apis/credentials>
2. Create or select a project.
3. Configure the OAuth consent screen with the app name **Lockin**.
4. Create an **OAuth client ID**.
5. Choose **Web application**.
6. Add these Authorized JavaScript origins for local development:
   - `http://localhost:5500`
   - `http://127.0.0.1:5500`
7. Copy the client ID. It ends with `.apps.googleusercontent.com`.

## 2. Add the client ID to Lockin

Open `js/config.js` and replace:

```js
googleClientId: "PASTE_YOUR_GOOGLE_WEB_CLIENT_ID_HERE.apps.googleusercontent.com",
```

with the client ID from Google. A client ID is public configuration. Never put the Google client secret in front-end code.

## 3. Run the project

```bash
cd "$HOME/Desktop/Lockin"
python3 -m http.server 5500
```

Open <http://localhost:5500/index.html> and click **Continue with Google**.

## Production backend contract

Set `useMockData` to `false` in `js/config.js`. Lockin will send:

```http
POST /api/auth/google
Content-Type: application/json

{
  "credential": "GOOGLE_ID_TOKEN"
}
```

The backend must verify the Google token signature, audience, issuer, and expiration before creating a Lockin session. Expected response:

```json
{
  "user": {
    "id": "database-user-id",
    "firstName": "Alex",
    "email": "alex@example.com",
    "picture": "https://example.com/avatar.jpg"
  }
}
```

Set the session in an HttpOnly cookie as agreed in `BACKEND-HANDOFF.md`; do not return a session token for browser storage. Changing mock mode only enables the Google request adapter: live session checks, logout, dashboard persistence, and backend authorization still need integration and testing.
