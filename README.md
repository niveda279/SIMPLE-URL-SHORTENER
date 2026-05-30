# ⚡ VoltLink - Premium URL Shortener & Analytics

VoltLink is a premium, high-fidelity Single Page Application (SPA) designed to make link sharing stunning, interactive, and trackable. Featuring a Node.js & Express backend, a lightweight SQLite database, and a highly responsive, modern glassmorphic frontend interface.

![VoltLink Design System](https://img.shields.io/badge/Design-Glassmorphism-purple?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Express-SQLite-blue?style=for-the-badge)

---

## ✨ Features

- **Instant Shortening**: Converts long web addresses into optimized, secure 6-character short codes (e.g., `http://localhost:3000/quIddZ`).
- **Duplicate Prevention**: Intelligently searches the database before generation to prevent multiple short codes from being generated for the same long URL.
- **Click Performance Tracking**: Access real-time statistics (total clicks, created date, and last accessed time) formatted directly to the user's local timezone.
- **Dynamic QR Code Generation**: Visual QR codes are generated dynamically for each shortened link, allowing users to scan on mobile devices instantly.
- **Gorgeous Glassmorphism Interface**: Featuring deep royal indigo gradients, active blurred ambient background glow cards, responsive flex/grid layouts, and elegant micro-animations.
- **Fail-Safe Toast System**: Attempts to access invalid or expired short codes cleanly redirect back to the home page with elegant visual notifications.

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, CORS
- **Database**: SQLite3 (Promisified SQL wrapper for non-blocking asynchronous actions)
- **Frontend**: Semantic HTML5, Vanilla modern CSS3 (Custom variables, Keyframe animations, Backdrop filters), Vanilla ES6+ Javascript (Asynchronous Fetch API, DOM manipulation)

---

## 🚀 Getting Started

Ensure you have [Node.js](https://nodejs.org/) installed (v18.0.0 or later is recommended).

### 1. Clone the repository & Navigate
```bash
git clone <repository-url>
cd simple-url-shortener
```

### 2. Install dependencies
```bash
npm install
```

### 3. Launch the Server
Start the local server (it will initialize the SQLite database automatically):
```bash
npm start
```
*Alternatively, you can run in watch mode during development:*
```bash
npm run dev
```

### 4. Open in Browser
Open your browser and navigate to:
```text
http://localhost:3000
```

---

## 📂 Project Structure

```text
simple-url-shortener/
├── package.json         # Project dependencies and script declarations
├── server.js            # Main server file, routes, and API endpoints
├── database.js          # SQLite connection wrapper and SQL queries
├── .gitignore           # Ignored files (node_modules, local databases, env files)
└── public/              # Frontend static asset directory
    ├── index.html       # Single Page Application core HTML structure
    ├── styles.css       # Responsive, glassmorphic stylesheets
    └── app.js           # Client-side validation, fetch API, and states
```

---

## 🔒 License

This project is licensed under the ISC License.
