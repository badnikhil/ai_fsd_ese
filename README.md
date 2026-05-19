# AI Driven Full Stack Development - Complaint System

A full-stack web application built using the MERN stack (MongoDB, Express, React, Node.js) with integrated AI capabilities to manage and analyze complaints.

## Features

* **User Authentication**: Secure login and signup using JWT and bcrypt.
* **Complaint Registration**: Users can submit complaints with details like title, description, category, and location.
* **Dashboard**: View all complaints, filter by category, and search by location.
* **Status Tracking**: Track and update complaint status (Pending, In Progress, Resolved).
* **AI Analysis**: Leverage Gemini AI to analyze complaints, detect priority, suggest departments, and generate automated responses.

## Tech Stack

* **Frontend**: React (Vite), Tailwind CSS, React Router, Axios, Lucide React
* **Backend**: Node.js, Express.js, MongoDB (Mongoose)
* **AI Integration**: Google Generative AI (Gemini)

## Setup Instructions

### Prerequisites
* Node.js
* MongoDB
* Gemini API Key (optional, falls back to mock logic if not provided)

### Backend Setup
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file with the following variables:
   ```
   MONGO_URI=your_mongodb_connection_string
   PORT=5000
   JWT_SECRET=your_jwt_secret
   GEMINI_API_KEY=your_gemini_api_key
   ```
4. Start the backend server: `npm start` (or `node server.js`)

### Frontend Setup
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

## API Endpoints

* `POST /api/users/signup` - Register a new user
* `POST /api/users/login` - Authenticate user & get token
* `POST /api/complaints` - Add a new complaint
* `GET /api/complaints` - Get all complaints
* `PUT /api/complaints/:id` - Update complaint status
* `GET /api/complaints/search?location=...` - Search complaints by location
* `POST /api/ai/analyze` - Analyze complaint using AI

## Deployment

This application is ready to be deployed on Render or similar platforms.
- Frontend: Configure build command as `npm run build` and publish directory as `dist`.
- Backend: Set start command as `node server.js` and add necessary environment variables.
