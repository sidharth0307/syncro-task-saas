'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OnboardingForm({ userId }: { userId: string }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Auto-generate slug when name changes
  const handleNameChange = (val: string) => {
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')    // Remove special chars
      .replace(/[\s_-]+/g, '-')    // Replace spaces with dashes
      .replace(/^-+|-+$/g, '');    // Trim dashes
    
    setName(val);
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus('Creating your workspace...');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          slug, 
          userId // <--- CRITICAL: Sending the ID we received from the parent
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create organization');
      }

      setStatus(' Success! Redirecting...');
      router.push(`/dashboard/${slug}`);
      router.refresh(); 

    } catch (err: any) {
      console.error(err);
      // Handle "Duplicate Key" error specifically for better UX
      if (err.message.includes('duplicate') || err.message.includes('slug')) {
        setStatus(' This URL is already taken. Please change the name.');
      } else {
        setStatus(` Error: ${err.message}`);
      }
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          Organization Name
        </label>
        <input 
          type="text" 
          placeholder="e.g. Acme Corp" 
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          Workspace URL
        </label>
        <div className="flex items-center">
          <span className="bg-slate-100 p-3 border border-r-0 border-slate-200 rounded-l-lg text-slate-500 text-sm select-none">
            /dashboard/
          </span>
          <input 
            type="text" 
            value={slug}
            readOnly
            className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-r-lg text-slate-600 font-mono text-sm outline-none cursor-not-allowed"
          />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={!name || isLoading}
        className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 active:transform active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Setting up...' : 'Create Workspace'}
      </button>

      {status && (
        <div className={`p-3 rounded-lg text-sm text-center ${status.includes('❌') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
          {status}
        </div>
      )}
    </form>
  );
}