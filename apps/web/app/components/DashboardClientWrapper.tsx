'use client';

import { useState } from 'react';
import TeamChat from './TeamChat';

export default function DashboardClientWrapper({ 
  children, 
  slug, 
  orgId, 
  userId, 
  userName 
}: { 
  children: React.ReactNode, 
  slug: string, 
  orgId: string, 
  userId: string, 
  userName: string 
}) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <>
      {/* This is a clever hack: We use React Portals or just CSS 
        to inject the button into the header if we wanted, 
        but simpler is to render a floating button or just put the 
        chat button logic here 
      */}
      
      {children}

      {/* Floating Chat Button (Bottom Right) */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 z-30 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-xl hover:bg-indigo-700 hover:scale-110 transition-all flex items-center justify-center group"
      >
        <svg className="w-7 h-7 group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
      </button>

      {/* The Chat Drawer */}
      <TeamChat 
        slug={slug} 
        orgId={orgId} 
        userId={userId} 
        userName={userName} // Pass user name for UI
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
      />
    </>
  );
}