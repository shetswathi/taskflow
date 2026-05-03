# ⚡ TaskFlow — Full Stack Task Manager

A production-ready Task Manager web app built with **Node.js**, **Express**, **MongoDB**, and vanilla JS frontend. Features real JWT authentication, full CRUD operations, and clean UI.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (Cloud) |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Frontend | HTML5 + CSS3 + Vanilla JS |
| Deployment | Render / Railway / Cyclic |

---

## 📁 Project Structure

```
taskmanager/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   ├── models/
│   │   ├── User.js            # User schema
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── auth.js            # /api/auth (login, signup, me)
│   │   └── tasks.js           # /api/tasks (CRUD)
│   ├── .env.example
│   ├── package.json
│   └── server.js              # Entry point
└── frontend/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── app.js
    └── index.html
```

---

## ⚙️ Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/taskflow.git
cd taskflow
```

### 2. Install dependencies
```bash
cd backend
npm install
```

### 3. Set up MongoDB Atlas
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free account
2. Create a new **Free Cluster**
3. Add a **Database User** (username + password)
4. Under **Network Access** → Add IP: `0.0.0.0/0` (allow all)
5. Get your **Connection String** from Connect → Drivers

### 4. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/taskmanager
JWT_SECRET=your_very_secret_key_here_make_it_long
NODE_ENV=development
```

### 5. Run the app
```bash
npm run dev
```
Open: `http://localhost:5000`

---

## 🌐 Deployment (Render — Free)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit - TaskFlow app"
git remote add origin https://github.com/yourusername/taskflow.git
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [render.com](https://render.com) → Create account → **New Web Service**
2. Connect your GitHub repo
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Under **Environment Variables** add:
   - `MONGODB_URI` → your Atlas connection string
   - `JWT_SECRET` → a long random string
   - `NODE_ENV` → `production`
5. Click **Deploy** — you'll get a live URL!

---

## 🔌 API Endpoints

### Auth
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/api/auth/signup` | Register user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Tasks
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/api/tasks` | Get all tasks (filterable) | ✅ |
| POST | `/api/tasks` | Create task | ✅ |
| GET | `/api/tasks/:id` | Get task by ID | ✅ |
| PUT | `/api/tasks/:id` | Update task | ✅ |
| DELETE | `/api/tasks/:id` | Delete task | ✅ |
| DELETE | `/api/tasks` | Delete all completed | ✅ |

### Query Params for GET /api/tasks
- `status` → `todo` | `in-progress` | `completed`
- `priority` → `low` | `medium` | `high`
- `sort` → `createdAt` | `dueDate` | `priority` | `title`
- `search` → text search in title/description

---

## ✨ Features

- ✅ **Real JWT Authentication** — Signup / Login / Logout
- ✅ **Full CRUD** — Create, Read, Update, Delete tasks
- ✅ **Filter & Sort** — By status, priority, due date, search
- ✅ **Task Properties** — Title, Description, Status, Priority, Due Date, Category
- ✅ **Dashboard Stats** — Completion rate, counts per status
- ✅ **Responsive UI** — Mobile-friendly
- ✅ **Keyboard Shortcut** — Press `N` to create new task

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (12 rounds)
- Routes protected with **JWT middleware**
- Input validated with **express-validator**
- Users can only access **their own tasks**
- CORS configured for production

---

## 👨‍💻 Author

Built for Full Stack Developer Internship — Round 2 Assignment
