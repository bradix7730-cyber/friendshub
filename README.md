# friendsHub

A student social workspace: accounts, friends, chat, study groups, assignments, study resources, AI study tools, weather, and a profile song.

## What works with real data

- **Accounts:** Sign up and log in with email and password. Passwords are hashed. Log out from the profile menu.
- **Friends:** Search people by name or @handle, send requests, accept or decline, cancel, and remove friends.
- **Chat:** Message your friends. New messages appear every 3 seconds.
- **Profile:** Your bio, major, university, and profile song are saved on the server.
- **AI tools:** Work for logged-in users when the server has an `ANTHROPIC_API_KEY`.

Still sample data for now: the feed posts, study groups, trending resources, and assignments.

## Requirements

- Node.js 20.6 or newer (Node 22 recommended)
- npm

## Run on your computer (step by step)

1. Extract the zip and open a terminal in the folder that contains `package.json`.
2. Install: `npm install`
3. (Optional, for AI tools) Copy `.env.example` to `.env` and put your key after `ANTHROPIC_API_KEY=`.
4. Build the web app: `npm run build`
5. Start the server: `npm run server`
6. Open `http://localhost:8787` in your browser. The server serves the app and the API together.

For development with live reload, run `npm run server` in one terminal and `npm run dev` in another, then open `http://localhost:5173`.

Accounts and messages are saved in `data/db.json`. Keep this file if you want to keep your users.

## Put it online so many people can use it

The server is one Node.js program that serves the web app, the API, and the database file. Any host that runs Node.js and keeps files between restarts works, for example Render or Railway.

1. Create a GitHub account and a new repository. Upload the project files. Do **not** upload `.env`, `node_modules`, or `data/` (the `.gitignore` already excludes them).
2. On Render (render.com), choose **New > Web Service** and connect the repository.
3. Set these values:
   - **Build command:** `npm install && npm run build`
   - **Start command:** `node server/index.mjs`
   - **Environment variables:**
     - `NODE_VERSION` = `22`
     - `DATA_FILE` = `/var/data/db.json`
     - `ANTHROPIC_API_KEY` = your key (optional, only for AI tools)
4. Add a **persistent disk** mounted at `/var/data`. Without it, all accounts and messages are erased on every restart or redeploy. Persistent disks need a paid plan.
5. Deploy. Render gives you an address like `https://friendshub.onrender.com`. Share that link.

Railway works the same way: add a volume and set `DATA_FILE` to a path inside it.

## Android APK that uses the online server

The APK is the web app wrapped for Android, so it needs the online server address.

1. Set the server address when building the web app. In Command Prompt, from the project folder:

   ```
   set VITE_API_BASE=https://friendshub.onrender.com
   npm run build
   npx cap sync android
   ```

   Use your own address in place of `friendshub.onrender.com`.

2. Build the APK in Android Studio as described in the setup guide (`npx cap open android`, then Build > Build APK).

Install the APK on phones. Each person signs up with their own account.

## Folder structure

```
friendshub/
├── package.json, index.html, vite.config.mjs, tsconfig.json
├── .env.example           Template for the optional AI key
├── server/
│   ├── index.mjs          Server: web app, API routes, CORS
│   ├── social.mjs         Accounts, profiles, friends, messages
│   ├── ai.mjs             AI study tools (need a logged-in user)
│   ├── store.mjs          JSON database file (saved safely on every change)
│   ├── auth.mjs           Password hashing, login tokens, default avatars
│   ├── lib.mjs            Input checks and helpers
│   └── test-lib.mjs       Tests for the helpers
└── src/
    ├── App.tsx            Layout, login gate, and app state
    ├── utils/api.ts       Calls the server and sends the login token
    ├── components/
    │   ├── AuthScreen.tsx     Log in and sign up
    │   ├── FriendsView.tsx    Friend search, requests, and friend list
    │   ├── MessagesView.tsx   Chat with friends
    │   └── ...                Other screens and cards
    └── ...
```

## Limits and next steps

- **Scale:** The JSON database file works well for a few thousand users. For more, move the data to PostgreSQL. This is the first upgrade to make when the app grows.
- **Security:** Login attempts are limited (10 wrong passwords, then 15 minutes locked per email). Add HTTPS through your host (Render and Railway provide it).
- **Chat:** Messages refresh every 3 seconds. Real-time chat needs WebSockets, which can be added later.
- **Backups:** Download `data/db.json` from the server regularly.
- **Still sample data:** Feed posts, groups, and trending resources. These can be moved to the server the same way as friends.

## Troubleshooting

- **Accounts disappear after a restart:** The persistent disk is missing, or `DATA_FILE` does not point to it.
- **"Cannot reach the friendsHub server":** The server is not running, or the APK was built without `VITE_API_BASE`.
- **Web app shows only a text message:** Run `npm run build` first, then start the server again.
- **AI tools say "not set up yet":** Add `ANTHROPIC_API_KEY` to `.env` (or to the host's environment variables), then restart.
- **Port in use:** Set another port with `PORT=9000`.
