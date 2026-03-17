import express from 'express';
import type { Request, Response } from 'express';
import * as dotenv from 'dotenv';
import cors from 'cors';
import http from 'http'; // 1. Import HTTP
import { Server } from 'socket.io'; // 2. Import Socket.IO
import { connectDB } from './db'; 
import { validate } from './middleware/validate';

// Schemas
import { createOrgSchema } from './schemas/orgSchema';
import { createTaskSchema } from './schemas/taskSchema';

// Controllers
import { addMember, createOrganization, deleteOrganization, getOrganizationBySlug, getUserOrgs, removeMember, updateOrganization } from './controllers/orgController';
import { createTask, deleteTask, getTasksByOrg, updateTaskStatus } from './controllers/taskController';
import { register, login } from './controllers/authController';
import { initializeSocketIO } from './controllers/socketController'; // 3. Import Socket Controller
import { getMessages } from './controllers/messageController'; // 4. Import Message Controller

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 5. Create HTTP Server (Needed to combine Express + Socket.io)
const httpServer = http.createServer(app);

// 6. Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true 
  }
});

// 7. Pass 'io' to our Socket Controller
initializeSocketIO(io);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());

// Routes
app.get('/health', (req: Request, res: Response): void => {
  res.status(200).json({ status: 'active', message: 'API is running' });
});

// Auth
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);

// Orgs
app.post('/api/organizations', validate(createOrgSchema), createOrganization);
app.get('/api/organizations/:slug', getOrganizationBySlug);
app.patch('/api/organizations/:slug', updateOrganization);
app.delete('/api/organizations/:slug', deleteOrganization);
app.post('/api/organizations/:slug/invite', addMember);
app.get('/api/users/:userId/organizations', getUserOrgs);
app.delete('/api/organizations/:slug/members', removeMember);

// Tasks
app.post('/api/organizations/:slug/tasks', validate(createTaskSchema), createTask);
app.get('/api/organizations/:slug/tasks', getTasksByOrg);
app.patch('/api/tasks/:id', updateTaskStatus);
app.delete('/api/tasks/:id', deleteTask);

// 8. New Route for Fetching Chat History (REST)
app.get('/api/organizations/:slug/messages', getMessages);

// Connect to DB and Start Server
const startServer = async () => {
  try {
    await connectDB();
    
    // 9. LISTEN using httpServer, NOT app
    httpServer.listen(PORT, () => {
      console.log(` Server locked and loaded on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();