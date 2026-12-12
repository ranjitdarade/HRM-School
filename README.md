# Quest Center — Free HRM Course Landing Page & CMS

A full-stack, CMS-managed landing page for **The Quest Center's Free Human Resource Management (HRM) Course**, built with **React + Vite** on the frontend and **Express + SQLite** on the backend.

## Features

- **Public Landing Page (`/`)**:
  - Sticky pill-shaped navigation bar & Hero section
  - HRM Career Problem & Transformation (Before / After comparison)
  - HRM Learning Journey (3-step progression)
  - Typical Learning Week (Mon–Sun schedule)
  - Course Benefits & Learning Support
  - HR Experts / Trainers carousel
  - Student Community collage & messaging
  - Student Experiences / Testimonials (admin-approved only)
  - Interactive FAQ accordion
  - Final CTA & minimal Quest Center Footer
- **Admin CMS Dashboard (`/admin`)**:
  - Secure JWT `HttpOnly` cookie authentication (`/admin/login`)
  - **Dashboard Overview**: Live section, trainer, testimonial, FAQ, and media counts
  - **Page Content & Section Manager**: Edit any section, add new sections from 14 templates, drag-and-drop reorder, hide/show, soft-archive/restore, **Save Draft**, **Preview Draft (`/preview`)**, and **Publish Changes**
  - **Dedicated Managers**: Trainers, Student Community, Testimonials, Learning Schedule, and FAQ
  - **Media Library**: Persistent disk storage (`server/uploads/`) supporting **PNG, JPG, JPEG, GIF, WebP, AVIF, BMP, sanitized SVG (memes & graphics up to 10 MB)** and **MP4, WebM, MOV, OGG videos (up to 50 MB)**
  - **SEO & Website Settings**: Page title, meta/Open Graph tags, brand colors, default CTA URL, contact/social links, and admin password management

---

## Prerequisites

- **Node.js v22.12+** (uses built-in `node --experimental-sqlite`)
- **npm 10+**
- **Visual Studio Code** (recommended)

---

## Step-by-Step: How to Run in VS Code

1. **Open the project in VS Code**
   - Open VS Code → **File → Open Folder...** → select `c:\Users\Ranjit\Downloads\HRM School`.

2. **Open the Integrated Terminal**
   - Press `` Ctrl + ` `` (or **Terminal → New Terminal**).

3. **Install dependencies** (if not already installed):
   ```powershell
   npm install
   ```

4. **Configure environment variables**
   - Ensure `.env` exists in the project root (copy `.env.example` if needed):
     ```env
     PORT=4000
     NODE_ENV=development
     JWT_SECRET=replace-with-a-long-random-secret-key
     ADMIN_EMAIL=admin@questcenter.org
     ADMIN_USERNAME=admin
     ADMIN_PASSWORD=YourStrongPassword123
     ADMIN_NAME=Quest Center Admin
     ```

5. **(Optional) Create or reset an Admin account**
   ```powershell
   npm run admin:create -- admin@questcenter.org YourStrongPassword123 admin "Quest Center Admin"
   ```

6. **Start the Frontend + Backend CMS together**
   ```powershell
   npm run dev
   ```
   This starts:
   - **Frontend (Vite):** http://localhost:5173/
   - **Backend CMS API (Express):** http://localhost:4000/

7. **Access the Application**
   - **Public Landing Page:** http://localhost:5173/
   - **Admin Login:** http://localhost:5173/admin/login
   - **Draft Preview (when logged in):** http://localhost:5173/preview

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs both the Express CMS server (`:4000`) and Vite dev client (`:5173`) concurrently. |
| `npm run dev:client` | Runs only the Vite frontend dev server. |
| `npm run dev:server` | Runs only the Express CMS backend with `--watch`. |
| `npm run build` | Builds the production React bundle into `dist/`. |
| `npm start` | Starts the Express server in production mode (serves `dist/` + `/api` + `/uploads`). |
| `npm run admin:create -- <email> <password> [username] [name]` | Creates or updates an administrator account in SQLite. |

---

## Project Structure

```text
├── server/
│   ├── config.js                  # Server port, JWT, upload limits & allowed MIME types
│   ├── index.js                   # Express app, Helmet, static /uploads, SPA fallback
│   ├── db/
│   │   ├── database.js            # SQLite schema initialization (9 tables)
│   │   ├── defaultContent.js      # Default Quest Center HRM landing page seed data
│   │   └── seed.js                # Idempotent database seeder
│   ├── middleware/
│   │   └── auth.js                # JWT cookie verification & login rate limiter
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/*
│   │   ├── publicRoutes.js        # /api/public/site (published content only)
│   │   ├── adminSectionsRoutes.js # Sections, settings, overview, preview, publish
│   │   ├── adminCollectionsRoutes.js # Trainers, testimonials, schedule, FAQs, community
│   │   └── adminMediaRoutes.js    # Media Library upload, replace, search, delete
│   ├── scripts/
│   │   └── createAdmin.js         # CLI admin user management
│   ├── data/                      # SQLite database file (quest_cms.db)
│   └── uploads/                   # Persistent uploaded images, GIFs, memes & videos
├── src/
│   ├── api/cmsApi.js              # Frontend API client
│   ├── components/                # Public landing page sections & reusable admin UI
│   ├── config/courseConfig.js     # Fallback configuration
│   ├── context/AuthContext.jsx    # Admin session state
│   ├── pages/
│   │   ├── PublicLandingPage.jsx  # Dynamic public & preview page renderer
│   │   └── admin/                 # Admin Login, Dashboard & CMS managers
│   ├── styles/                    # Design tokens, global styles & admin styles
│   └── utils/                     # URL sanitization & icon registry
├── .env.example
├── package.json
└── vite.config.js
```

---

## Production Deployment

1. Build the frontend:
   ```powershell
   npm run build
   ```
2. Set `NODE_ENV=production` and a strong `JWT_SECRET` in `.env`.
3. Start the server:
   ```powershell
   npm start
   ```
4. Ensure `server/data/` and `server/uploads/` are stored on persistent disk volumes.
