import { Server, Socket } from 'socket.io';
import Message from '../models/Message';

// This function initializes all socket event listeners
export const initializeSocketIO = (io: Server) => {
  
  io.on('connection', (socket: Socket) => {
    console.log(`User connected: ${socket.id}`);

    // 1. Join Organization Room
    socket.on('join_room', (orgId) => {
      socket.join(orgId);
      console.log(`Socket ${socket.id} joined room ${orgId}`);
    });

    // 2. Handle Sending Messages
    socket.on('send_message', async (data) => {
      try {
        const { content, senderId, orgId, parentId } = data;

        // Save to Database
        const newMessage = await Message.create({
          content,
          sender: senderId,
          organization: orgId,
          parentId: parentId || null
        });

        // Populate sender info so frontend can show Avatar/Name
        const populatedMsg = await newMessage.populate('sender', 'name email');

        // Broadcast to everyone in that specific Organization Room
        io.to(orgId).emit('receive_message', populatedMsg);
      } catch (err) {
        console.error("Error sending message:", err);
      }
    });

    // 3. Handle Editing
    socket.on('edit_message', async (data) => {
      const { messageId, newContent, orgId } = data;
      const updated = await Message.findByIdAndUpdate(messageId, { 
        content: newContent, 
        isEdited: true 
      }, { new: true }).populate('sender', 'name email');
      
      io.to(orgId).emit('message_updated', updated);
    });

    // 4. Handle Deleting
    socket.on('delete_message', async (data) => {
      const { messageId, orgId } = data;
      // Soft delete (YouTube style)
      const deleted = await Message.findByIdAndUpdate(messageId, { 
        isDeleted: true,
        content: "[This message was deleted]" 
      }, { new: true }).populate('sender', 'name email');
      
      io.to(orgId).emit('message_updated', deleted);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected');
    });
  });
};