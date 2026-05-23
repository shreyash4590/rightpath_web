# 🛣️ RightPath — Community Traffic & Road Alert System

> Know before you go. Real-time road incident alerts powered by community reports,
> live weather, and AI — built for monsoon-heavy regions like Pune.

---

## What it does

- **Live map** — shows all active incidents (accidents, waterlogging, road blocks, traffic) as markers on OpenStreetMap
- **Early warning banner** — auto-shows when rain is detected or high-severity incidents are reported
- **Community reporting** — any user can drop a pin and report an incident in under 30 seconds
- **Upvote / confirm** — other users confirm incidents so the map stays accurate
- **AI advisories** — Gemini generates plain-English alert messages from incident + weather data
- **Push notifications** — browser push via Firebase FCM so users are alerted before they leave home
- **Weather integration** — OpenWeatherMap detects rain → triggers traffic warning automatically

---

## Tech stack (all free tier)

| Layer       | Technology                         | Why                              |
|-------------|-------------------------------------|----------------------------------|
| Frontend    | React + Vite                        | Fast dev, modern tooling         |
| Styling     | CSS Modules + custom tokens         | No extra dependencies            |
| Map         | Leaflet.js + OpenStreetMap          | 100% free, no API key needed     |
| Database    | Firebase Firestore (Spark plan)     | Real-time updates, free 50k reads/day |
| Notifications | Firebase FCM                      | Free push notifications          |
| Weather     | OpenWeatherMap free tier            | 1M calls/month free              |
| AI          | Gemini 1.5 Flash API                | 1500 free requests/day           |
| Backend     | Node.js + Express                   | Lightweight, easy to maintain    |
| Hosting     | Vercel (client) + Render (server)   | Both free tier                   |

---

## Project structure

```
rightpath-web/
├── client/               React frontend (Vite)
│   └── src/
│       ├── pages/        One file per screen
│       ├── components/   Reusable UI pieces
│       └── services/     All external API calls
└── server/               Node.js Express backend
    └── routes/           One file per API group
```

---

## Local setup

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/rightpath-web.git
cd rightpath-web
```

### 2. Install all dependencies

```bash
npm run install:all
```

### 3. Set up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project called `rightpath`
3. Enable **Firestore** (start in test mode for development)
4. Enable **Cloud Messaging** and get your VAPID key from Project Settings → Cloud Messaging
5. Copy your web app config from Project Settings → General

### 4. Get API keys (all free)

| Service         | Where to get it                                      |
|-----------------|------------------------------------------------------|
| OpenWeatherMap  | [openweathermap.org/api](https://openweathermap.org/api) → free tier |
| Gemini API      | [aistudio.google.com](https://aistudio.google.com) → Get API key |

### 5. Create environment files

**client/.env** (copy from `.env.example`)
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_VAPID_KEY=...
VITE_OPENWEATHER_API_KEY=...
VITE_GEMINI_API_KEY=...
```

**server/.env**
```
OPENWEATHER_API_KEY=...
GEMINI_API_KEY=...
PORT=5000
```

### 6. Run locally

```bash
npm run dev
```

- Frontend → http://localhost:3000
- Backend  → http://localhost:5000

---

## Firestore rules (set this in Firebase console)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /incidents/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['type','locationName','coordinates','isActive']);
      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['upvotes','isActive']);
    }
  }
}
```

---

## Deployment

### Frontend → Vercel (free)
1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project → select `rightpath-web`
3. Set root directory to `client`
4. Add all `VITE_` environment variables in Vercel dashboard
5. Deploy

### Backend → Render.com (free)
1. Go to [render.com](https://render.com) → New Web Service → connect GitHub repo
2. Set root directory to `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all server environment variables
6. Deploy

---

## Adding new incident types

Edit `client/src/services/incidentService.js` → `INCIDENT_TYPES` array.
The map markers, report form dropdown, and filter buttons all pick it up automatically.

---

## Contributing / handing over

The codebase is organised so each file has one clear job:
- Change a page → edit `client/src/pages/`
- Change a reusable component → edit `client/src/components/`
- Change how data is fetched/stored → edit `client/src/services/`
- Change a server API → edit `server/routes/`

No magic, no unnecessary abstractions.
