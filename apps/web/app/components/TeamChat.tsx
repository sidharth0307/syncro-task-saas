'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';

interface User {
  _id: string;
  name: string;
}

interface Message {
  _id: string;
  content: string;
  sender: User;
  parentId: string | null;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
}

interface TeamChatProps {
  slug: string;
  orgId: string;
  userId: string;
  userName: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function TeamChat({ slug, orgId, userId, isOpen, onClose }: TeamChatProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Define URL explicitly
    const BACKEND_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

    console.log(` [TeamChat] Connecting to ${BACKEND_URL} for Org: ${orgId}`);

    // 2. Create Socket with "forceNew" to prevent tab conflicts
    const newSocket = io(BACKEND_URL, {
        transports: ['websocket', 'polling'],
        withCredentials: true,
        forceNew: true,       
        reconnectionAttempts: 5,
        autoConnect: false    
    });

    // 3. Attach Listeners BEFORE connecting
    newSocket.on('connect', () => {
      console.log(" [TeamChat] Socket Connected! ID:", newSocket.id);
      // Join the room immediately upon connection
      newSocket.emit('join_room', orgId);
    });

    newSocket.on('connect_error', (err) => {
        console.error("[TeamChat] Connection Error:", err.message);
        // If namespace error persists, it logs here
        if (err.message === "Invalid namespace") {
            console.error(" Client is trying to connect to a namespace that doesn't exist on server.");
        }
    });

    newSocket.on('receive_message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
      scrollToBottom();
    });

    newSocket.on('message_updated', (updatedMsg: Message) => {
      setMessages((prev) => prev.map(m => m._id === updatedMsg._id ? updatedMsg : m));
    });

    // 4. Connect manually now that everything is set up
    newSocket.connect();
    setSocket(newSocket);

    // 5. Fetch History (REST)
    fetch(`${BACKEND_URL}/api/organizations/${slug}/messages`)
      .then(res => {
         if(!res.ok) throw new Error(`Status: ${res.status}`);
         return res.json();
      })
      .then(data => {
        if(Array.isArray(data)) setMessages(data);
      })
      .catch(err => console.error(" [TeamChat] History Fetch Error:", err));

    // Cleanup
    return () => {
      console.log(" [TeamChat] Disconnecting...");
      newSocket.disconnect();
    };
  }, [orgId, slug]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const thread = useMemo(() => {
    const parents = messages.filter(m => !m.parentId);
    const replies = messages.filter(m => m.parentId);
    return parents.map(parent => ({
      ...parent,
      replies: replies.filter(r => r.parentId === parent._id)
    }));
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !socket) return;

    if (editingId) {
      socket.emit('edit_message', { messageId: editingId, newContent: inputValue, orgId });
      setEditingId(null);
    } else {
      socket.emit('send_message', {
        content: inputValue,
        senderId: userId,
        orgId,
        parentId: replyingTo?._id || null
      });
    }
    setInputValue("");
    setReplyingTo(null);
  };

  const startEdit = (msg: Message) => {
    setInputValue(msg.content);
    setEditingId(msg._id);
    setReplyingTo(null);
  };

  const handleDelete = (messageId: string) => {
    if (!socket) return;
    if (confirm("Delete this message?")) {
      socket.emit('delete_message', { messageId, orgId });
    }
  };

  const MessageBubble = ({ msg, isReply = false }: { msg: Message, isReply?: boolean }) => {
    const isMe = msg.sender._id === userId;
    
    return (
      <div className={`group flex gap-3 ${isReply ? 'mt-2 pl-4 border-l-2 border-slate-100' : 'mt-4'}`}>
        <div className="shrink-0 w-8 h-8 rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center text-xs font-bold">
          {msg.sender.name ? msg.sender.name.charAt(0).toUpperCase() : '?'}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between">
             <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">{msg.sender.name || 'Unknown'}</span>
                <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                {msg.isEdited && <span className="text-[9px] text-slate-400 italic">(edited)</span>}
             </div>
             {!msg.isDeleted && (
               <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setReplyingTo(msg)} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600">REPLY</button>
                  {isMe && (
                    <>
                      <button onClick={() => startEdit(msg)} className="text-[10px] font-bold text-slate-400 hover:text-blue-600">EDIT</button>
                      <button onClick={() => handleDelete(msg._id)} className="text-[10px] font-bold text-slate-400 hover:text-red-600">DELETE</button>
                    </>
                  )}
               </div>
             )}
          </div>
          <div className={`text-sm mt-1 leading-relaxed ${msg.isDeleted ? 'text-slate-400 italic' : 'text-slate-700'}`}>
            {msg.content}
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full md:w-100 bg-white shadow-2xl border-l border-slate-100 flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            Team Chat
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 transition">
             <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-white custom-scrollbar">
           {messages.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
               <svg className="w-12 h-12 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
               <p className="text-sm">No messages yet. Say hello!</p>
             </div>
           ) : (
             thread.map(parent => (
               <div key={parent._id}>
                 <MessageBubble msg={parent} />
                 {parent.replies.map(reply => (
                   <MessageBubble key={reply._id} msg={reply} isReply={true} />
                 ))}
               </div>
             ))
           )}
           <div ref={scrollRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-slate-50 border-t border-slate-100">
           {(replyingTo || editingId) && (
             <div className="flex justify-between items-center text-xs text-slate-500 mb-2 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                <span>{editingId ? 'Editing message...' : `Replying to ${replyingTo?.sender.name}...`}</span>
                <button onClick={() => { setReplyingTo(null); setEditingId(null); setInputValue(""); }} className="text-indigo-600 font-bold hover:underline">Cancel</button>
             </div>
           )}
           <form onSubmit={handleSend} className="flex gap-2">
             <input 
               value={inputValue}
               onChange={(e) => setInputValue(e.target.value)}
               placeholder="Type a message..."
               className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-black text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
             />
             <button type="submit" disabled={!inputValue.trim()} className="bg-indigo-600 text-white rounded-xl px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
             </button>
           </form>
        </div>
      </div>
    </>
  );
}