# Nomi Decors — Poster Showcase Website

A premium, white-themed poster catalogue with an Instagram-based enquiry and ordering flow.
No payment gateway. No automatic order placement. Customers send order details via Instagram DM.

## Tech Stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: SQLite (via Node's built-in `node:sqlite`)
- Uploads: Multer
- Auth: bcrypt + express-session

## Project Structure

```
nomi-decors/
├── server.js
├── config/db.js
├── routes/
│   ├── products.js
│   └── admin.js
├── middleware/
│   ├── auth.js
│   └── upload.js
├── public/
│   ├── index.html
│   ├── css/styles.css
│   ├── js/main.js
│   ├── uploads/
│   └── adminpanel/index.html
├── data/            (SQLite database, auto-created)
├── .env
└── .env.example
```

## Installation

1. Install Node.js 22+ (tested on v26).
2. Extract/copy the project and open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure environment:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set at least:

   - `SESSION_SECRET` — a long random string
   - `ADMIN_USERNAME` — admin login username
   - `ADMIN_PASSWORD` — admin login password (hashed on first run)
   - `INSTAGRAM_USERNAME` — brand Instagram handle (without @)
   - `PORT` — server port (default 3000)

5. Start the server:

   ```bash
   npm start
   ```

6. Open:

   - Public site: http://localhost:3000
   - Admin panel: http://localhost:3000/adminpanel

On first run the database is created, an admin user is seeded from `.env`,
and 10 sample posters are added.

## Admin Usage

- Visit `/adminpanel` and sign in with the credentials from `.env`.
- Dashboard shows total / visible / hidden / featured counts.
- Add, edit, delete products; upload images; set category, price, stock, featured, visibility.
- Changes reflect on the public site immediately.

## Customer Flow

1. Browse products, filter by category, search.
2. Add items to cart (persisted in localStorage).
3. Open cart, review items, see **COD AVAILABLE**.
4. Click Checkout, fill name / mobile / address.
5. Copy the generated order message.
6. Open Instagram DM and paste the message.
7. Order is confirmed only after the seller responds.

## Deployment

- Set `NODE_ENV=production` and a strong `SESSION_SECRET`.
- Use a process manager (PM2) or container.
- Ensure the `data/` and `public/uploads/` directories are persisted (volumes).
- Put behind a reverse proxy (nginx) with HTTPS; cookies use `secure` in production.
- Back up `data/nomi.db` and `public/uploads/`.

## Security Notes

- Admin credentials are never exposed to the frontend.
- Passwords are hashed with bcrypt.
- Admin APIs require an authenticated server-side session.
- Inputs are validated on the server.