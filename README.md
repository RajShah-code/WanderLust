# 🏠 WanderLust — Full-Stack Rental Listing Platform

WanderLust is a full-stack rental listing web app inspired by Airbnb, built with **Node.js**, **Express**, **MongoDB**, and **EJS**. It allows users to register, log in, create and manage property listings, and leave comments on listings.

---

## 📸 Preview

> **Stack:** Node.js · Express · MongoDB · Mongoose · EJS · Passport.js · Leaflet + Geoapify

![WanderLust screenshot](docs/screenshot.png)
<!-- TODO: add a screenshot at docs/screenshot.png -->

---

## ✨ Features

- 🔐 **User Authentication** — Secure sign-up and login powered by `passport-local-mongoose`
- 🏡 **Listing Management** — Create, view, update, and delete property listings
- 💬 **Comments System** — Add and delete comments on individual listings
- 🗺️ **Interactive Maps** — View exact listing locations using open-source **Leaflet** maps and the **Geoapify Geocoding API**
- 🔍 **Search Functionality** — Search listings by title (case-insensitive)
- 🖼️ **Auto Image Assignment** — Fallback to a curated pool of Pexels images when no image URL is provided
- 🔒 **Authorization Guards** — Only the listing/comment author can edit or delete their own content
- 📱 **Responsive, accessible UI** — Works down to phone widths, with a skip link, visible keyboard focus and reduced-motion support
- 🧭 **Helpful empty and error states** — Clear messages for empty search results and a custom 404 page
- 🔔 **Flash Messages** — Success and error notifications on key user actions

---

## 🗂️ Project Structure

The app follows an MVC-style layout: **Models** (Mongoose schemas in `models/`), **Views** (EJS templates in `views/`), and the controller/route logic, which currently lives in `app.js` with shared auth checks in `middleware.js`.

```
WanderLust/
├── app.js                  # Main Express app — all routes & server logic
├── middleware.js           # Auth & authorization middleware functions
├── imageLinks.js           # Pool of fallback Pexels image URLs
├── .env.example            # Template for the required environment variables
├── package.json            # NPM dependencies and project metadata
│
├── models/
│   ├── listings.js         # Mongoose schema for property listings
│   ├── comment.js          # Mongoose schema for comments
│   └── user.js             # Mongoose schema for users (with passport-local-mongoose)
│
├── views/
│   ├── home.ejs            # Home page with search and the latest listings
│   ├── notFound.ejs        # Custom 404 page
│   ├── allListings.ejs     # Grid of all listings with search results & flash messages
│   ├── listingDetails.ejs  # Single listing detail page with comments
│   ├── newListing.ejs      # Form to create a new listing
│   ├── updateListing.ejs   # Form to update an existing listing
│   ├── newUser.ejs         # Sign-up page
│   ├── user.ejs            # Login page
│   ├── settings.ejs        # Placeholder settings page (no route yet)
│   ├── disclaimer.ejs      # Disclaimer / privacy / terms page
│   └── partials/
│       ├── header.ejs      # Sticky navbar with search bar & user dropdown
│       └── footer.ejs      # Site footer
│
├── public/
│   ├── css/                # Page and component stylesheets
│   └── js/
│       └── formValidation.js   # Client-side form validation for listing forms
│
├── init/
│   ├── sampleData.js       # Sample listing seed data
│   └── addData.js          # Script to seed database with sample data
│
└── UI/                     # (Stitch UI design files — not used at runtime)
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)
- A free [Geoapify](https://www.geoapify.com/) API key (for the listing map)

### 1. Clone the Repository

```bash
git clone https://github.com/RajShah-code/WanderLust.git
cd WanderLust
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Purpose |
|---|---|
| `MONGO_URL` | MongoDB connection string |
| `SESSION_SECRET` | Secret used to sign the session cookie |
| `MAP_KEY` | Geoapify API key for geocoding and map tiles |

> **Note on `MAP_KEY`:** You can either provide just the API key or the entire Geoapify URL string; the application will automatically extract the key.

### 4. Seed the Database (Optional)

To populate the database with sample listings, run the seed script from inside the `init/` folder (it loads `../.env`):

```bash
cd init
node addData.js
cd ..
```

### 5. Start the Server

```bash
node app.js
```

Or with auto-reload using `nodemon` (included as a dependency):

```bash
npx nodemon app.js
```

The app will be live at: **[http://localhost:8080](http://localhost:8080)**

---

## 🔗 Routes Reference

| Method | Route | Description | Auth Required |
|--------|-------|-------------|:---:|
| `GET` | `/` | Home page | ❌ |
| `GET` | `/all-listings` | View all listings | ❌ |
| `GET` | `/search?query=` | Search listings by title | ❌ |
| `GET` | `/listings/:id` | View single listing details | ❌ |
| `GET` | `/new-listing` | New listing form | ✅ |
| `POST` | `/new-listing` | Create a new listing | ✅ |
| `GET` | `/update-listings/:id` | Edit listing form | ✅ (owner only) |
| `PUT` | `/update-listings/:id` | Update a listing | ✅ (owner only) |
| `DELETE` | `/listings/:id` | Delete a listing | ✅ (owner only) |
| `POST` | `/listings/:id/comments` | Add a comment | ✅ |
| `DELETE` | `/listings/:id/comments/:commentId` | Delete a comment | ✅ (author only) |
| `GET` | `/new-user` | Sign-up page | ❌ |
| `POST` | `/new-user` | Register a new user | ❌ |
| `GET` | `/log-in` | Login page | ❌ |
| `POST` | `/log-in` | Authenticate user | ❌ |
| `POST` | `/log-out` | Log out current user | ✅ |

---

## 🧩 Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js |
| **Framework** | Express.js v5 |
| **Database** | MongoDB + Mongoose |
| **Templating** | EJS + ejs-mate (layouts) |
| **Authentication** | Passport.js + passport-local-mongoose |
| **Sessions** | express-session |
| **Maps & Geocoding** | Leaflet.js + Geoapify API |
| **Flash Messages** | connect-flash |
| **HTTP Overrides** | method-override (PUT/DELETE from forms) |
| **Icons** | Font Awesome 6 |
| **Env Config** | dotenv |

---

## 🔐 Authentication & Authorization

- Passwords are **never stored in plain text** — hashing and salting is handled automatically by `passport-local-mongoose`.
- Sessions persist for **3 days** by default (configurable via `sessionOptions`).
- Protected routes redirect unauthenticated users to `/log-in` and restore the original destination after login via `saveRedirectUrl` middleware.
- **`isAuthor`** middleware (in `middleware.js`) verifies that the logged-in user owns the listing before allowing edits or deletion.
- **`isCommentAuthor`** middleware correctly verifies that the logged-in user is the comment's author before allowing deletion.

---

## 🌱 Database Seeding

The `init/` folder contains a seed script to quickly populate your database:

```bash
cd init && node addData.js
```

This inserts all entries from `init/sampleData.js` into the `listings` collection. It then automatically closes the MongoDB connection. Note that seeded listings will have no `owner` field, which may affect edit/delete visibility on the UI.

---

## 🛡️ Security Notes

- The `SESSION_SECRET` in `.env` **must be changed** before any production deployment.
- The `.env` file is listed in `.gitignore` and is never committed; use `.env.example` as the template.
- The session cookie is set with `httpOnly: true` to mitigate XSS attacks.

---

## 📄 License

This project is built for **educational purposes** as part of a web development learning curriculum. Feel free to fork and experiment.

---

*Built with ❤️ using Node.js, Express, and MongoDB.*
