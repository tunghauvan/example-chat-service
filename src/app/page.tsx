"use client"

import { useState, useEffect, useRef } from "react"
import { io } from "socket.io-client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Hash, Send, Plus, Users } from "lucide-react"

interface User {
  id: string
  name?: string
  email: string
  avatar?: string
}

interface Channel {
  id: string
  name: string
  description?: string
  isPrivate: boolean
}

interface Message {
  id: string
  content: string
  channelId: string
  userId: string
  createdAt: string
  user: User
}

export default function Home() {
  const [channels, setChannels] = useState<Channel[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [socket, setSocket] = useState<any>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [typingUsers, setTypingUsers] = useState<{[key: string]: string}>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Initialize socket connection
  useEffect(() => {
    const socketInstance = io({
      path: '/api/socketio',
    })

    setSocket(socketInstance)

    socketInstance.on('connect', () => {
      setIsConnected(true)
      console.log('Connected to socket server')
    })

    socketInstance.on('disconnect', () => {
      setIsConnected(false)
      console.log('Disconnected from socket server')
    })

    // Listen for new messages
    socketInstance.on('new_message', (message: Message) => {
      if (message.channelId === selectedChannel) {
        setMessages(prev => [...prev, message])
      }
    })

    // Listen for typing indicators
    socketInstance.on('user_typing', (data: { userId: string; userName: string; isTyping: boolean }) => {
      setTypingUsers(prev => {
        const newTypingUsers = { ...prev }
        if (data.isTyping) {
          newTypingUsers[data.userId] = data.userName
        } else {
          delete newTypingUsers[data.userId]
        }
        return newTypingUsers
      })
    })

    return () => {
      socketInstance.disconnect()
    }
  }, [selectedChannel])

  // Join/leave channel when selected channel changes
  useEffect(() => {
    if (socket && selectedChannel) {
      // Leave previous channel if any
      if (socket.currentChannel) {
        socket.emit('leave_channel', {
          channelId: socket.currentChannel,
          userId: 'current-user'
        })
      }
      
      // Join new channel
      socket.emit('join_channel', {
        channelId: selectedChannel,
        userId: 'current-user'
      })
      
      socket.currentChannel = selectedChannel
    }
  }, [selectedChannel, socket])

  // Fetch channels from API
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const response = await fetch('/api/channels')
        if (response.ok) {
          const data = await response.json()
          setChannels(data)
          if (data.length > 0 && !selectedChannel) {
            setSelectedChannel(data[0].id)
          }
        }
      } catch (error) {
        console.error('Error fetching channels:', error)
        // Fallback to mock data
        const mockChannels: Channel[] = [
          { id: "1", name: "general", description: "General discussion", isPrivate: false },
          { id: "2", name: "random", description: "Random topics", isPrivate: false },
          { id: "3", name: "dev-chat", description: "Development talk", isPrivate: false },
        ]
        setChannels(mockChannels)
        setSelectedChannel("1")
      } finally {
        setIsLoading(false)
      }
    }

    fetchChannels()
  }, [selectedChannel])

  // Fetch messages for selected channel
  useEffect(() => {
    if (!selectedChannel) return

    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/messages?channelId=${selectedChannel}`)
        if (response.ok) {
          const data = await response.json()
          setMessages(data)
        }
      } catch (error) {
        console.error('Error fetching messages:', error)
        // Fallback to mock messages if no messages exist
        if (messages.length === 0) {
          const mockMessages: Message[] = [
            {
              id: "1",
              content: "Welcome to the chat app! 🎉",
              channelId: selectedChannel,
              userId: "1",
              createdAt: new Date().toISOString(),
              user: { id: "1", name: "System", email: "system@example.com" }
            }
          ]
          setMessages(mockMessages)
        }
      }
    }

    fetchMessages()
  }, [selectedChannel])

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Handle typing indicator
  const handleTyping = (isTyping: boolean) => {
    if (socket && selectedChannel) {
      if (isTyping) {
        socket.emit('typing_start', {
          channelId: selectedChannel,
          userId: 'current-user',
          userName: 'You'
        })
      } else {
        socket.emit('typing_stop', {
          channelId: selectedChannel,
          userId: 'current-user'
        })
      }
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChannel) return

    const messageData = {
      content: newMessage,
      channelId: selectedChannel,
      userId: "current-user" // This should be the actual user ID in a real app
    }

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      })

      if (response.ok) {
        const message = await response.json()
        
        // Send via socket for real-time updates
        if (socket) {
          socket.emit('send_message', message)
        }
        
        setMessages(prev => [...prev, message])
        setNewMessage("")
      } else {
        // Fallback to local update if API fails
        const message: Message = {
          id: Date.now().toString(),
          content: newMessage,
          channelId: selectedChannel,
          userId: "current-user",
          createdAt: new Date().toISOString(),
          user: { id: "current-user", name: "You", email: "you@example.com" }
        }
        
        if (socket) {
          socket.emit('send_message', message)
        }
        
        setMessages(prev => [...prev, message])
        setNewMessage("")
      }
    } catch (error) {
      console.error('Error sending message:', error)
      // Fallback to local update if API fails
      const message: Message = {
        id: Date.now().toString(),
        content: newMessage,
        channelId: selectedChannel,
        userId: "current-user",
        createdAt: new Date().toISOString(),
        user: { id: "current-user", name: "You", email: "you@example.com" }
      }
      
      if (socket) {
        socket.emit('send_message', message)
      }
      
      setMessages(prev => [...prev, message])
      setNewMessage("")
    }
  }

  const handleCreateChannel = async () => {
    const channelName = prompt("Enter channel name:")
    if (!channelName || channelName.trim() === '') return

    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: channelName.trim(),
          description: '',
          isPrivate: false
        }),
      })

      if (response.ok) {
        const newChannel = await response.json()
        setChannels(prev => [...prev, newChannel])
        setSelectedChannel(newChannel.id)
      } else {
        console.error('Failed to create channel')
      }
    } catch (error) {
      console.error('Error creating channel:', error)
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const selectedChannelData = channels.find(c => c.id === selectedChannel)

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2 mb-4">
            <Hash className="h-6 w-6 text-primary" />
            <h1 className="font-bold text-xl">Chat App</h1>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-xs text-muted-foreground">
              {isConnected ? 'Real-time' : 'Offline'}
            </span>
          </div>
          <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleCreateChannel}>
            <Plus className="h-4 w-4 mr-2" />
            New Channel
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          <div className="mb-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Channels</h3>
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setSelectedChannel(channel.id)}
                className={`w-full text-left p-2 rounded-md flex items-center gap-2 hover:bg-accent transition-colors ${
                  selectedChannel === channel.id ? 'bg-accent' : ''
                }`}
              >
                <Hash className="h-4 w-4" />
                <span className="font-medium">{channel.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-14 border-b flex items-center px-4">
          {selectedChannelData && (
            <div className="flex items-center gap-3">
              <Hash className="h-5 w-5 text-muted-foreground" />
              <div>
                <h2 className="font-semibold">#{selectedChannelData.name}</h2>
                {selectedChannelData.description && (
                  <p className="text-sm text-muted-foreground">
                    {selectedChannelData.description}
                  </p>
                )}
              </div>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="secondary">
              <Users className="h-3 w-3 mr-1" />
              3 online
            </Badge>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <p>Loading messages...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages
                  .filter(msg => msg.channelId === selectedChannel)
                  .map((message) => (
                    <div key={message.id} className="flex gap-3 group">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={message.user.avatar} />
                        <AvatarFallback>
                          {message.user.name?.[0] || message.user.email[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-medium text-sm">
                            {message.user.name || message.user.email}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(message.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{message.content}</p>
                      </div>
                    </div>
                  ))}
                {Object.keys(typingUsers).length > 0 && (
                  <div className="text-sm text-muted-foreground italic">
                    {Object.values(typingUsers).join(', ')} {Object.keys(typingUsers).length === 1 ? 'is' : 'are'} typing...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Message Input */}
        <div className="border-t p-4">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onFocus={() => handleTyping(true)}
              onBlur={() => handleTyping(false)}
              placeholder={`Message #${selectedChannelData?.name || 'channel'}`}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              className="flex-1"
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!newMessage.trim() || !selectedChannel}
              size="icon"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}