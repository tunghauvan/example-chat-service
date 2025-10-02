import { Server } from 'socket.io';

interface ChatMessage {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  user: {
    id: string;
    name?: string;
    email: string;
    avatar?: string;
  };
  createdAt: string;
}

interface JoinChannelData {
  channelId: string;
  userId: string;
}

export const setupSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Join a channel
    socket.on('join_channel', (data: JoinChannelData) => {
      socket.join(data.channelId);
      console.log(`User ${data.userId} joined channel ${data.channelId}`);
      
      // Notify other users in the channel
      socket.to(data.channelId).emit('user_joined', {
        userId: data.userId,
        channelId: data.channelId,
        timestamp: new Date().toISOString(),
      });
    });

    // Leave a channel
    socket.on('leave_channel', (data: JoinChannelData) => {
      socket.leave(data.channelId);
      console.log(`User ${data.userId} left channel ${data.channelId}`);
      
      // Notify other users in the channel
      socket.to(data.channelId).emit('user_left', {
        userId: data.userId,
        channelId: data.channelId,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle new messages
    socket.on('send_message', (message: ChatMessage) => {
      console.log('New message:', message);
      
      // Broadcast message to all users in the channel
      io.to(message.channelId).emit('new_message', message);
    });

    // Handle typing indicators
    socket.on('typing_start', (data: { channelId: string; userId: string; userName: string }) => {
      socket.to(data.channelId).emit('user_typing', {
        userId: data.userId,
        userName: data.userName,
        channelId: data.channelId,
        isTyping: true,
      });
    });

    socket.on('typing_stop', (data: { channelId: string; userId: string }) => {
      socket.to(data.channelId).emit('user_typing', {
        userId: data.userId,
        channelId: data.channelId,
        isTyping: false,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};