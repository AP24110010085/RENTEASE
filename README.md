# Rent Ease Platform

A full-stack MERN (MongoDB, Express, React, Node.js) web application connecting landlords and tenants for rental properties.

## Features

### Authentication & Authorization
- JWT based authentication.
- Role-based access control (Tenant, Landlord, Admin).
- Password hashing using bcrypt.

### Property Management (Landlords)
- Add, Edit, Delete property listings.
- Upload multiple property images (via Cloudinary).
- Manage property amenities, price, and location.

### Search & Filtering (Tenants)
- Search properties by location.
- Filter properties by maximum price.

### Communication
- Send messages to landlords directly from the property detail page.
- Real-time backend setup using Socket.io (ready for frontend integration).

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React (Icons).
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (Mongoose).
- **Uploads:** Multer, Cloudinary.
- **Real-time:** Socket.io.

## Setup Instructions

### 1. Backend Setup

1. Navigate to the `backend` directory.
   ```bash
   cd backend
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Update `.env` file in the `backend` directory with your actual MongoDB URI and Cloudinary credentials:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/rentease
   JWT_SECRET=your_jwt_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. Start the backend server (dev mode).
   ```bash
   npm run dev
   # or
   node server.js
   ```

### 2. Frontend Setup

1. Navigate to the `frontend` directory.
   ```bash
   cd frontend
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Since Vite runs on port 5173 by default, set up a proxy in `vite.config.js` to point to `http://localhost:5000` for API calls, or just run it as is since Axios calls use relative paths (make sure to configure proxy).
4. Start the frontend development server.
   ```bash
   npm run dev
   ```

## Folder Structure

```text
RENTEASE/
├── backend/
│   ├── config/          # DB, Cloudinary config
│   ├── controllers/     # Route logic (Auth, Property, Message)
│   ├── middlewares/     # Auth, Upload (Multer) middleware
│   ├── models/          # Mongoose Schemas
│   ├── routes/          # Express Routes
│   ├── server.js        # Main Entry
│   └── .env             # Environment variables
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, Reusable components
    │   ├── context/     # Auth Context
    │   ├── pages/       # Home, Login, Register, Dashboard, PropertyDetail
    │   ├── App.jsx      # React Router Setup
    │   └── main.jsx     # Vite React Entry
    ├── tailwind.config.js
    └── package.json
```

## Deployment Steps

1. Provision a MongoDB Atlas cluster and get the connection string.
2. Sign up for Cloudinary and get API keys.
3. Deploy Backend to Render/Heroku:
   - Set environment variables (`MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_*`).
4. Deploy Frontend to Vercel/Netlify:
   - Ensure the API base URL points to your deployed backend URL.

## Author

Developed as part of the Advanced MERN Stack Project.
