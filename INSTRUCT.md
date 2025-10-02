# Multi-Channel Chat Application Guide

## Overview
This guide provides instructions for the multi-channel chat application built with Next.js 15, Prisma, SQLite, and Socket.io. The application features real-time messaging across multiple channels with a modern, responsive UI.

## Features
- Real-time messaging using Socket.io
- Multiple chat channels
- User avatars and profiles
- Typing indicators
- Create new channels
- Responsive design for mobile and desktop
- Persistent message storage with SQLite

## Technology Stack
- **Frontend**: Next.js 15 with App Router, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API routes, Prisma ORM
- **Database**: SQLite
- **Real-time**: Socket.io
- **UI Components**: shadcn/ui with Lucide icons

## Project Structure
```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── channels/route.ts          # Channel CRUD operations
│   │   │   ├── channels/[id]/members/route.ts  # Channel membership
│   │   │   └── messages/route.ts         # Message operations
│   │   ├── page.tsx                       # Main chat interface
│   │   └── layout.tsx                     # Root layout
│   ├── components/ui/                     # shadcn/ui components
│   ├── hooks/                             # Custom React hooks
│   └── lib/
│       ├── db.ts                          # Prisma database client
│       ├── socket.ts                      # Socket.io server setup
│       └── utils.ts                       # Utility functions
├── prisma/
│   ├── schema.prisma                      # Database schema
│   └── seed.ts                            # Database seed script
└── server.ts                              # Custom server with Socket.io
```

## Database Schema
The application uses the following entities:
- **User**: Stores user information (id, email, name, avatar)
- **Channel**: Chat channels (id, name, description, isPrivate)
- **Message**: Individual messages (id, content, channelId, userId)
- **ChannelMember**: Many-to-many relationship between users and channels

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Database Setup
1. Push the Prisma schema to the database:
   ```bash
   npm run db:push
   ```

2. (Optional) Seed the database with sample data:
   ```bash
   npx tsx prisma/seed.ts
   ```

### Running the Application
1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### Channels
- `GET /api/channels` - Get all channels
- `POST /api/channels` - Create a new channel
  ```json
  {
    "name": "channel-name",
    "description": "Channel description",
    "isPrivate": false
  }
  ```

### Messages
- `GET /api/messages?channelId=:id` - Get messages for a specific channel
- `POST /api/messages` - Send a new message
  ```json
  {
    "content": "Message content",
    "channelId": "channel-id",
    "userId": "user-id"
  }
  ```

### Channel Members
- `POST /api/channels/:id/members` - Add a user to a channel
- `DELETE /api/channels/:id/members?userId=:id` - Remove a user from a channel

## Socket.io Events

### Client to Server
- `join_channel` - Join a channel
  ```javascript
  socket.emit('join_channel', {
    channelId: 'channel-id',
    userId: 'user-id'
  });
  ```

- `leave_channel` - Leave a channel
  ```javascript
  socket.emit('leave_channel', {
    channelId: 'channel-id',
    userId: 'user-id'
  });
  ```

- `send_message` - Send a message
  ```javascript
  socket.emit('send_message', messageObject);
  ```

- `typing_start` - User started typing
  ```javascript
  socket.emit('typing_start', {
    channelId: 'channel-id',
    userId: 'user-id',
    userName: 'User Name'
  });
  ```

- `typing_stop` - User stopped typing
  ```javascript
  socket.emit('typing_stop', {
    channelId: 'channel-id',
    userId: 'user-id'
  });
  ```

### Server to Client
- `new_message` - New message received
- `user_joined` - User joined the channel
- `user_left` - User left the channel
- `user_typing` - User typing indicator

## Usage Guide

### For Users
1. **Viewing Channels**: The sidebar shows all available channels
2. **Switching Channels**: Click on any channel to view its messages
3. **Sending Messages**:
   - Type your message in the input field at the bottom
   - Press Enter or click the Send button
   - Messages appear instantly for all users in the channel
4. **Creating Channels**:
   - Click the "New Channel" button in the sidebar
   - Enter a channel name
   - The new channel will appear in the list

### Real-time Features
- **Connection Status**: A green/red dot in the sidebar shows if you're connected to the real-time server
- **Typing Indicators**: When someone is typing, you'll see "User is typing..." in the message area
- **Live Updates**: Messages from other users appear instantly without refreshing

## Development

### Adding New Features
1. **Database Changes**: Update `prisma/schema.prisma` and run `npm run db:push`
2. **API Endpoints**: Add new routes in `src/app/api/`
3. **UI Components**: Use existing shadcn/ui components or create new ones
4. **Socket Events**: Update `src/lib/socket.ts` for server-side and the main page for client-side

### Code Quality
- Run ESLint to check code quality:
  ```bash
  npm run lint
  ```

### Troubleshooting
- **Database Issues**: Delete the `db/custom.db` file and run `npm run db:push` again
- **Socket Connection**: Ensure the server is running and check browser console for errors
- **Build Errors**: Check all TypeScript types are properly defined

## Deployment
The application is ready for deployment with:
- Vercel (recommended for Next.js applications)
- Any platform that supports Node.js and SQLite

## Future Enhancements
- User authentication with NextAuth.js
- Private channels with invite-only access
- Message reactions and emojis
- File/image uploads
- Message search functionality
- User online status
- Push notifications
- Message threading

## Support
For issues or questions, refer to the project documentation or create an issue in the repository.