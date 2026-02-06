# Syncro Task SaaS

A full-stack project management dashboard featuring real-time collaboration, role-based access, and task tracking.

---

## Key Features

- **Real-Time Team Chat:** Powered by Socket.io (WebSockets) with multi-tab support  
- **Task Management:** Create, assign, and update tasks dynamically  
- **Organization Support:** Role-based permissions (Owner and Member roles) using MongoDB  
- **Secure Authentication:** NextAuth.js tailored for multi-organization access  
- **Modern UI:** Built with Next.js 15, Tailwind CSS, and Framer Motion  

---

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS  
- **Backend:** Node.js, Express, Socket.io  
- **Database:** MongoDB Atlas (Cloud)  

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/sidharth0307/syncro-task-saas.git
cd syncro-task-saas
```

---

### 2. Install Dependencies

This project is set up as a monorepo. Run in the root directory:

```bash
npm install
```

---

### 3. Configure Environment Variables

Create a `.env` file in the apps/api and a `.env.local` file in the apps/web directory by copying the example:

```bash
cp .env.example .env
```

Then open the `.env` and `.env.local` file and fill in your `DATABASE_URL` (MongoDB Atlas) and `NEXT_PUBLIC_API_URL`, `AUTH_SECRET`.

---

### 4. Run the Application

Start both the client and server concurrently:

```bash
npm run dev
```

**Frontend:** http://localhost:3000  
**Backend:** http://localhost:5000  

---

## Project Structure

```
/apps/web  - Next.js Frontend Application
/apps/api  - Express & Socket.io Backend Server
```
