'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function InviteMember({ slug, userId }: { slug: string, userId: string }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Sending...');

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/${slug}/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, userId }),
    });

    const data = await res.json();

    if (res.ok) {
      setStatus(' Added! They will see it on their dashboard.');
      setEmail('');
      router.refresh(); // Refresh to show the new member count immediately
      setTimeout(() => setIsOpen(false), 1000);
    } else {
      if (res.status === 404) {
        setStatus(' User not found. Ask them to register first!');
    } else {
        setStatus(` ${data.message}`);
    }
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-indigo-100 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        <span>Invite</span>
      </button>
    );
  }

  return (
    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-50 animate-in fade-in slide-in-from-top-2">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-bold text-slate-800">Invite Team Member</h3>
        <button 
          onClick={() => setIsOpen(false)} 
          className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-50 hover:bg-slate-100 p-1 rounded-full"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      <form onSubmit={handleInvite} className="flex flex-col gap-3">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
          <input 
            type="email" 
            placeholder="colleague@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full text-sm border border-slate-200 bg-slate-50 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            required
            autoFocus
          />
        </div>
        
        <button 
          type="submit" 
          className="w-full bg-indigo-600 text-white text-xs font-bold py-2 rounded-lg hover:bg-indigo-700 active:scale-95 transition-all shadow-sm shadow-indigo-200"
        >
          Send Invitation
        </button>
        
        {status && (
          <div className={`text-xs p-2 rounded-lg text-center font-medium ${status.includes('✅') ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
            {status}
          </div>
        )}
      </form>
    </div>
  );
}