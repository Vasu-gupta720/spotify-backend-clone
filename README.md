# Soundify — Full-Stack Spotify Clone

A full-stack music streaming and artist studio web application featuring a **Node.js / Express 5 / MongoDB / ImageKit** backend and a **Spotify-themed React + Vite** frontend.

## Features

### Backend (`backend/`)
- **Authentication & Authorization** using `bcryptjs` password hashing and `jsonwebtoken` (JWT) issued via both `token` cookie and JSON response.
- **Role-Based Access Control** supporting `user` (listener) and `artist` accounts.
- **Cloud Audio Uploads** using `multer` (in-memory storage, **5 MB** limit) streamed to **ImageKit** (`@imagekit/nodejs`).
- **MongoDB Schemas** via Mongoose for `user`, `music`, and `album` collections.

### Frontend (`frontend/`)
- **Spotify-Inspired Dark UI** with ambient backdrop gradients, custom scrollbars, animated equalizer bars, responsive layout, and styled scrub/volume sliders.
- **Full HTML5 Audio Player** supporting play/pause, previous/next, seek, shuffle, repeat (`off` / `all` / `one`), volume/mute, and a slide-out queue drawer.
- **Auth Modal** for signing in or registering as either an **Artist** or a **Listener**.
- **Artist Studio** featuring:
  - Drag-and-drop audio uploader with **5 MB** validation and local pre-upload preview (`POST /api/music/upload`).
  - Album creator that bundles real uploaded track ObjectIds into MongoDB albums (`POST /api/music/albums`).
- **Views**: Home (with live API status), Search & Browse Moods, Your Library (Tracks / Albums), Liked Songs, Album Detail, and Artist Studio.
- **Same-Origin Dev Proxy** via Vite (`/api` → `http://localhost:3000`) so cookies work seamlessly without modifying backend CORS configuration.

---

## Project Structure

```text
spotify-backend_clone/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js      # Register & login handlers
│   │   │   └── music.controller.js     # Track upload & album creation
│   │   ├── db/
│   │   │   └── db.js                   # MongoDB connection
│   │   ├── models/
│   │   │   ├── user.schema.js          # User model (user | artist)
│   │   │   ├── music.schema.js         # Music track model
│   │   │   └── album.schema.js         # Album model
│   │   ├── routes/
│   │   │   ├── auth.routes.js          # /api/auth/*
│   │   │   └── music.routes.js         # /api/music/*
│   │   ├── services/
│   │   │   └── storage.service.js      # ImageKit upload service
│   │   └── app.js                      # Express app setup
│   ├── .env                            # Environment variables (not committed)
│   ├── package.json
│   └── server.js                       # Server entry point (port 3000)
├── frontend/
│   ├── src/
│   │   ├── api/client.js               # Fetch wrappers for backend endpoints
│   │   ├── components/                 # Sidebar, Topbar, PlayerBar, AuthModal, QueueDrawer, TrackTable, Toasts
│   │   ├── context/AppContext.jsx      # Global auth, catalog, navigation, and audio state
│   │   ├── styles/index.css            # Spotify dark theme design system
│   │   ├── utils/format.js             # Time, file size, gradient, and date helpers
│   │   ├── views/                      # Home, Search, Library, Liked, Album, Studio
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                  # Vite config with /api proxy to port 3000
└── README.md
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Node.js, Express 5, Mongoose 9 (MongoDB), Multer 2, ImageKit Node SDK v7, JWT, bcryptjs, cookie-parser, dotenv |
| **Frontend** | React 19, Vite 6, Lucide React, HTML5 Audio API, custom CSS design system |

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** connection string (local or MongoDB Atlas)
- **ImageKit** account and private API key

### 1. Configure Backend Environment

Create `backend/.env` with the following variables:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
```

### 2. Install Dependencies & Start the Backend

```bash
cd backend
npm install
npm run dev
```

The API server runs at **`http://localhost:3000`**.

### 3. Install Dependencies & Start the Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser. All `/api/*` requests are proxied to `http://localhost:3000`.

### Production Build (Frontend)

```bash
cd frontend
npm run build
npm run preview
```

---

## API Reference

| Method | Endpoint | Auth | Request Body / Format | Success Response |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | JSON: `{ username, email, password, role }` (`role`: `"user"` \| `"artist"`, password min 6 chars) | `201` `{ message, token, user: { id, username, email, role } }` + sets `token` cookie |
| `POST` | `/api/auth/login` | Public | JSON: `{ username, email, password }` | `200` `{ message, token, user: { id, username, email, role } }` + sets `token` cookie |
| `POST` | `/api/music/upload` | **Artist** (`token` cookie or `Authorization: Bearer <token>`) | `multipart/form-data`: `title` (string), `music` (audio file, max **5 MB**) | `201` `{ message, music: { id, uri, title, artist } }` |
| `POST` | `/api/music/albums` | **Artist** (`token` cookie only) | JSON: `{ title, musics: [musicId, ...] }` | `201` `{ message, album: { id, title, artist, musics } }` |

### Example Upload (`curl`)

```bash
curl -X POST http://localhost:3000/api/music/upload \
  -H "Authorization: Bearer <YOUR_ARTIST_JWT>" \
  -F "title=Midnight Horizon" \
  -F "music=@./track.mp3"
```

---

## Notes & Known Limitations

- The backend currently has **no `GET` listing routes** (`GET /api/music`, `GET /api/music/albums`, `GET /api/auth/me`) and **no `POST /api/auth/logout`** route. The frontend therefore caches tracks uploaded and albums created during use (along with their real MongoDB IDs and ImageKit URLs) in `localStorage`.
- `POST /api/music/albums` reads auth strictly from `req.cookies.token` (not `Authorization` headers), which works automatically in development through the Vite proxy.
- The backend has no CORS middleware configured, so in production either serve the built frontend from the same origin or place both behind a reverse proxy.
- Uploaded audio files must be **5 MB or smaller** (enforced by Multer in `backend/src/routes/music.routes.js`).
