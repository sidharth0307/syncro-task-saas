'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DangerZone({ slug, userId }: { slug: string, userId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirmSlug !== slug) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/${slug}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (res.ok) {
        // Redirect back to the onboarding/home page after deletion
        router.push('/');
        router.refresh();
      }
    } catch (error) {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative">
      {/* 1. TRIGGER BUTTON */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors border ${isOpen ? 'bg-red-50 text-red-600 border-red-200' : 'text-slate-400 hover:text-red-600 border-transparent hover:bg-red-50'}`}
        title="Workspace Settings"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="hidden sm:inline">Delete Workspace</span>
      </button>

      {/* 2. FLOATING POPOVER (Absolute Positioned) */}
      {isOpen && (
        <>
          {/* Invisible click-away mask */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>

          <div className="absolute top-full left-0 mt-3 w-120 z-50 bg-white border border-red-100 rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            {/* Decorative Background */}
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <svg className="w-24 h-24 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72zM12 4a1 1 0 011 1v7a1 1 0 11-2 0V5a1 1 0 011-1z" clipRule="evenodd" /></svg>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              Delete Workspace
            </h3>
            
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">
              Permanently delete <span className="font-bold text-slate-900">{slug}</span>? This cannot be undone.
            </p>

            <div className="flex flex-col gap-3 relative z-10">
               <input 
                 type="text" 
                 placeholder={`Type "${slug}" to confirm`}
                 className="w-full px-4 py-2 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-400"
                 value={confirmSlug}
                 onChange={(e) => setConfirmSlug(e.target.value)}
                 autoComplete="off"
                 autoFocus
               />
               
               <div className="flex gap-2">
                 <button 
                    onClick={() => setIsOpen(false)}
                    className="flex-1 px-4 py-2 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                 >
                    Cancel
                 </button>
                 <button 
                    onClick={handleDelete}
                    disabled={confirmSlug !== slug || isDeleting}
                    className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md shadow-red-100 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                 >
                    {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                 </button>
               </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}