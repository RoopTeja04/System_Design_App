# System Design App

A small social platform built as three Node.js services and a React client. Users can create accounts, publish image or video posts, follow people, and interact with posts through likes, comments, and bookmarks.

## Services

| App | Port | Responsibility |
| --- | ---: | --- |
| `client` | 5173 | React interface (Vite) |
| `Authentication` | 5001 | Registration, login, password reset, token validation |
| `Feed` | 6001 | Posts, follows, likes, comments, bookmarks, direct messages, notifications, and live updates |
| `Profile` | 7001 | Profiles, account settings, profile posts |

All three services use the same MongoDB database. Redis is optional and is used as a profile cache when configured.

## Run locally

1. Install Node.js 20 or newer.
2. Create a MongoDB database and copy `.env.example` to `.env` in the project root. Set `MONGO_URI` and a long random `JWT_SECRET`. Redis values can be left blank.
3. Install dependencies in each app folder:

   ```powershell
   cd Authentication; npm install; cd ..
   cd Feed; npm install; cd ..
   cd Profile; npm install; cd ..
   cd client; npm install
   ```

4. Start each service in its own terminal from the matching folder with `npm run dev`.
5. Start the client from `client` with `npm run dev`, then open the local URL printed by Vite.

The client has development API URLs in `client/.env.development`. For a deployed client, configure `VITE_AUTH_API_URL`, `VITE_FEED_API_URL`, and `VITE_PROFILE_API_URL` in the hosting environment. The Auth service also needs `MONGO_URI` and `JWT_SECRET`; Feed and Profile need `MONGO_URI`. Set Redis credentials only when using Redis.

## Checks

From `client`, `npm run build` creates a production bundle and `npm run lint` checks the React source. Each service has `npm run lint` for its JavaScript files.
