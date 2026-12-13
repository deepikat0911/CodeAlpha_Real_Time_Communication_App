# 🚀 SyncSpace – Real-Time Communication & Collaboration Platform

**SyncSpace** is a full-stack real-time communication and collaboration platform that brings video conferencing, instant messaging, screen sharing, file sharing, and collaborative whiteboarding together in one application.

Developed as part of the **CodeAlpha Full Stack Development Internship – Task 4: Real-Time Communication App**.

---

## ✨ Key Features

### 🔐 Authentication
- User registration and login
- JWT-based authentication
- Secure password hashing
- Protected routes
- User profile management

### 🎥 Video Conferencing
- Create and join meeting rooms
- Real-time audio and video communication
- Multi-user video conferencing
- Microphone and camera controls
- Participant management

### 🖥️ Screen Sharing
- Share your screen during meetings
- Start and stop screen sharing
- Real-time screen sharing with participants

### 💬 Real-Time Chat
- Instant messaging during meetings
- Real-time message delivery
- Sender details and timestamps
- Message history

### 📁 File Sharing
- Upload and share files
- Share documents and images
- File information and download functionality

### 🎨 Collaborative Whiteboard
- Interactive digital whiteboard
- Freehand drawing
- Multiple pen colours
- Adjustable brush size
- Eraser and clear canvas
- Real-time whiteboard synchronization

### 📊 Meeting Management
- Create and join meetings
- Unique meeting IDs
- Meeting history
- Participant information
- Meeting invitation links

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| HTML5 | Web structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| PostgreSQL | Relational database |
| Socket.IO | Real-time communication |
| WebRTC | Video and audio communication |
| JWT | Authentication |
| bcrypt | Password hashing |
| Git & GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Neon PostgreSQL | Cloud database |

---

## 📂 Project Structure

```text
syncspace/
│
├── .gitignore
├── README.md
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   ├── server.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── meetingController.js
│   │   ├── messageController.js
│   │   ├── fileController.js
│   │   └── whiteboardController.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── meetingRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── fileRoutes.js
│   │   └── whiteboardRoutes.js
│   │
│   ├── socket/
│   │   └── socketHandler.js
│   │
│   └── uploads/
│
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── vercel.json
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        │
        ├── styles/
        │   └── index.css
        │
        ├── context/
        │   └── AuthContext.jsx
        │
        ├── services/
        │   ├── api.js
        │   └── socket.js
        │
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   ├── Sidebar.jsx
        │   ├── VideoTile.jsx
        │   ├── ChatPanel.jsx
        │   ├── FilePanel.jsx
        │   ├── WhiteboardPanel.jsx
        │   └── ParticipantsPanel.jsx
        │
        ├── layouts/
        │   └── DashboardLayout.jsx
        │
        └── pages/
            ├── LandingPage.jsx
            ├── RegisterPage.jsx
            ├── LoginPage.jsx
            ├── DashboardPage.jsx
            ├── CreateMeetingPage.jsx
            ├── JoinMeetingPage.jsx
            ├── LiveMeetingRoom.jsx
            ├── MeetingHistoryPage.jsx
            ├── ProfilePage.jsx
            └── SettingsPage.jsx
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd syncspace
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:5000
```

### 4. PostgreSQL Database Setup

1. Create a PostgreSQL database using pgAdmin or Neon.
2. Open the SQL Query Tool.
3. Execute `database/schema.sql`.
4. Execute `database/seed.sql`.
5. Configure the database connection in the backend `.env` file.

### 5. Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## 🌐 Deployment

| Application Component | Deployment Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |

### Frontend Deployment
1. Push the project to GitHub.
2. Import the frontend folder into Vercel.
3. Configure the build command: `npm run build`.
4. Set the output directory to `dist`.
5. Add `VITE_API_URL` with the deployed backend URL.
6. Deploy the application.

### Backend Deployment
1. Connect the GitHub repository to Render.
2. Set the backend root directory to `backend`.
3. Configure the build command: `npm install`.
4. Configure the start command: `npm start`.
5. Add the production environment variables.
6. Deploy the backend.

### Database Deployment
1. Create a PostgreSQL database on Neon.
2. Copy the connection string.
3. Add it as `DATABASE_URL` in the backend environment variables.
4. Execute the database schema and seed files.

**Note:** Use a persistent backend host for Socket.IO connections. Vercel serverless functions do not provide persistent WebSocket server connections. Configure CORS and production URLs correctly.

---

## 🔒 Security

- Secure password hashing using bcrypt
- JWT-based authentication
- Protected API endpoints
- Environment variable management
- Input validation
- Database access security
- CORS configuration
- File upload validation

---

## 🎯 Project Objective

The objective of SyncSpace is to develop a unified real-time communication platform that simplifies online meetings and collaboration. It integrates video conferencing, messaging, screen sharing, file sharing, and digital whiteboarding into a single full-stack web application.

This project demonstrates practical knowledge of frontend development, backend engineering, REST API development, relational database management, WebRTC, Socket.IO, and cloud deployment.

---

## 🚀 Future Enhancements

- Meeting recording
- Background blur
- Meeting scheduling
- Push notifications
- Advanced collaboration tools
- End-to-end encryption

---

## 👩‍💻 Internship Details

**Internship:** CodeAlpha Full Stack Development Internship

**Domain:** Full Stack Development

**Task:** Task 4 – Real-Time Communication App

**Project Name:** SyncSpace

**Developer:** Deepika T.

---

⭐ If you find this project useful, consider giving this repository a star!

