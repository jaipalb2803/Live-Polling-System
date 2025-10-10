# Live Polling System

## Overview
This project is a real-time Live Polling System designed for classroom or group interactions, featuring two personas: **Teacher** and **Student**. It enables teachers to create and manage polls, monitor responses, and interact with students via live chat. Students can join, answer questions, view live results, chat, and see other participants. The UI strictly follows the provided Figma design for a modern, responsive experience.

## Features
- **Teacher Dashboard**: Create polls, view results, manage participants, kick students, and chat.
- **Student Dashboard**: Answer polls, view live results, chat, see participants, and get kicked notifications.
- **Live Chat**: Real-time messaging between all participants.
- **Live Poll Results**: Dynamic bar charts showing poll results as answers are submitted.
- **Poll History**: View all previous questions, answers, and correct options.
- **Responsive UI**: Fully styled per Figma reference.

## Requirements
- Node.js (v16+ recommended)
- npm (v8+ recommended)

## Installation
1. **Clone the repository**
   ```sh
   git clone <your-repo-url>
   cd live_polling_sys
   ```
2. **Install backend dependencies**
   ```sh
   cd backend
   npm install
   ```
3. **Install frontend dependencies**
   ```sh
   cd ../frontend
   npm install
   ```

## How to Run
1. **Start the backend server**
   ```sh
   cd backend
   node server.js
   ```
   The backend will run on `http://localhost:5000` by default.

2. **Start the frontend React app**
   ```sh
   cd ../frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000` by default.

## Implementation & Project Structure
```
live_polling_sys/
├── backend/
│   ├── server.js           # Express + Socket.io backend
│   ├── package.json        # Backend dependencies
├── frontend/
│   ├── public/
│   │   └── index.html      # Main HTML file
│   ├── src/
│   │   ├── App.js          # Main React app
│   │   ├── App.css         # Global styles
│   │   ├── index.js        # React entry point
│   │   ├── pollSlice.js    # Redux slice for poll state
│   │   ├── PollHistory.js  # Poll history modal/component
│   │   ├── RoleSelection.js# Role selection UI
│   │   ├── socket.js       # Socket.io client setup
│   │   ├── store.js        # Redux store setup
│   │   ├── StudentDashboard.js # Student dashboard
│   │   ├── StudentIntro.js # Student intro screen
│   │   ├── TeacherDashboard.js # Teacher dashboard
│   ├── package.json        # Frontend dependencies
```

## Flow of the Project
### 1. **Role Selection**
- On launch, users select their role (Teacher or Student).

### 2. **Teacher Flow**
- Teacher creates a poll (question + options).
- Poll is broadcast to all students in real time.
- Teacher can view live results, see participants, chat, and kick students.
- Teacher can view poll history with answers and correct options.

### 3. **Student Flow**
- Student joins by entering their name.
- Student waits for a poll; when available, answers the question.
- Student sees live results and can chat or view participants.
- If kicked, student sees a notification and is removed from the session.
- Student can view poll history.

### 4. **Live Chat & Participants**
- Both roles can open a modal to chat or view the live participant list.
- Teacher can kick students from the participant list.

### 5. **Poll History**
- Accessible from both dashboards, shows all previous questions, answers, and correct options with bar charts.

## How It Works
- **Backend**: Express.js server with Socket.io for real-time events (polls, chat, participants, kick).
- **Frontend**: React + Redux for state management, Socket.io-client for real-time updates, styled per Figma.
- **State**: Redux manages poll, chat, participants, buffer/loading, and poll history.
- **UI**: Responsive, dynamic, and matches Figma design for all screens and modals.

## Notes
- All code is contained in the `live_polling_sys` folder.
- Only necessary files are included; no unrelated files present.
- For any issues, ensure both backend and frontend servers are running and dependencies are installed.

---
**Author:** Intervue Assignment
