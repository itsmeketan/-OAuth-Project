# 🖼️ MERN OAuth Image Search App

A full-stack MERN application that allows users to log in using OAuth (Google, GitHub, or Facebook), search images from Unsplash, view global top searches, and maintain individual search history.  
Built with **MongoDB**, **Express**, **React**, **Node.js**, and **Passport.js**.

---

## 🚀 Features

- 🔐 OAuth authentication (Google, GitHub, Facebook) via Passport.js  
- 🌇 Image search powered by Unsplash API  
- 📜 User search history stored in MongoDB  
- 🔝 Top 5 global search terms banner (aggregated)  
- 🖼️ Multi-select image grid with live counter  
- 🧭 Responsive UI with TailwindCSS  
- 🧰 Docker setup for local deployment  
- 🧾 Postman Collection & cURL examples included  

---

## 🏗️ Folder Structure

```
/ (repo root)
├── client/                   # React frontend
│   ├── src/
│   │   ├── pages/            # Login, Search, History pages
│   │   ├── components/       # UI components (Navbar, ImageGrid, etc.)
│   │   ├── services/         # Axios API setup
│   │   └── main.jsx
│   ├── public/
│   └── package.json
│
├── server/                   # Express backend
│   ├── src/
│   │   ├── config/           # db.js, passport.js
│   │   ├── controllers/      # searchController, authController, historyController
│   │   ├── middleware/       # ensureAuth, errorHandler
│   │   ├── models/           # User.js, Search.js
│   │   ├── routes/           # authRoutes.js, searchRoutes.js, historyRoutes.js
│   │   └── app.js
│   ├── server.js
│   └── package.json
│
├── .env.example              # Environment variable template
├── docker-compose.yml        # Docker config for backend, frontend & MongoDB
├── postman_collection.json   # Ready-to-import Postman file
├── README.md
└── docs/                     # Screenshots & GIFs
    ├── oauth-login.png
    ├── top-searches.png
    ├── search-results.png
    └── history.png
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

### 2️⃣ Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3️⃣ Environment Configuration

Copy the example env file and fill in your keys:

```bash
cp .env.example .env
```

### 4️⃣ Environment Variables

**Server (.env):**

```env
PORT=5000
BASE_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/<db>

UNSPLASH_ACCESS_KEY=your_unsplash_access_key_here

GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_secret
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_secret
FACEBOOK_CLIENT_ID=your_facebook_app_id
FACEBOOK_CLIENT_SECRET=your_facebook_app_secret

SESSION_SECRET=your_secure_random_string
```

**Frontend (client/.env):**

```env
VITE_BASE_URL=http://localhost:5000
```

---

## ▶️ Running the App

### Development Mode

```bash
# Start backend
cd server
npm run dev

# Start frontend
cd ../client
npm run dev
```

The app will be available at:  
🌐 `http://localhost:5173`

---

## 🧪 API Endpoints

### 🔐 Authentication

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/auth/google` | GET | Start Google OAuth flow |
| `/auth/github` | GET | Start GitHub OAuth flow |
| `/auth/facebook` | GET | Start Facebook OAuth flow |
| `/auth/status` | GET | Check if user is authenticated |
| `/auth/logout` | GET | Log out current user |

---

### 🔍 Image Search

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/api/search` | POST | Perform Unsplash search and store query in DB |
| `/api/top-searches` | GET | Return top 5 search terms across all users |

**Request Example:**

```bash
curl -X POST http://localhost:5000/api/search -H "Content-Type: application/json" -d '{"term":"mountains"}' -b cookies.txt
```

---

### 🕓 User History

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/api/history` | GET | Returns logged-in user’s search history |

**Example:**

```bash
curl -X GET http://localhost:5000/api/history -b cookies.txt
```

---

### 💓 Health Check

| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/api/health` | GET | Verifies if server is running |

**Example:**

```bash
curl http://localhost:5000/api/health
```

---

## 📬 Postman Collection

A ready-to-import Postman collection is included in this repository:

📁 `postman_collection.json`

**How to Use:**
1. Import into Postman  
2. Set the environment variable:
   ```
   BASE_URL = http://localhost:5000
   ```
3. Run the auth, search, history, and top-search endpoints in sequence.  

---

## 🐳 Docker Setup

You can run the entire stack with Docker Compose.

```bash
docker-compose up --build
```

This spins up:
- **MongoDB** (Database)
- **Server** (Backend API)
- **Client** (React app)

Access the app at [http://localhost:5173](http://localhost:5173)

---

## 📸 Visual Proof

Screenshots/GIFs (stored under `/docs/`):

| Screenshot | Description |
|-------------|-------------|
| `oauth-login.png` | OAuth login (Google/GitHub/Facebook) |
| `top-searches.png` | Top 5 global search terms banner |
| `search-results.png` | Unsplash search results grid |
| `history.png` | User’s personal search history |
| *(optional)* `multi-select.gif` | Multi-select feature in action |

---

## 🧰 Troubleshooting

| Problem | Solution |
|----------|-----------|
| OAuth login fails | Check `.env` keys and OAuth redirect URIs |
| “Unauthorized” error | Ensure cookies/sessions enabled in browser |
| MongoDB not connecting | Verify `MONGO_URI` and network access |
| Unsplash API error | Check `UNSPLASH_ACCESS_KEY` validity |

---

## 🧾 License

This project is for **educational and portfolio purposes**.  
© 2025 — Developed as part of the **Full Stack Developer Assignment (UD Studios)**.
