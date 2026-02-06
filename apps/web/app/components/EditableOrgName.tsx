'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EditableOrgName({ initialName, slug }: { initialName: string, slug: string }) {
  const [name, setName] = useState(initialName);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setIsEditing(false);
    router.refresh();
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2 animate-in fade-in duration-200">
        <input 
          className="text-2xl md:text-3xl font-extrabold text-slate-900 bg-transparent border-b-2 border-indigo-500 outline-none w-full min-w-50 pb-1 placeholder-slate-300"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') setIsEditing(false);
          }}
        />
        <div className="flex gap-1">
          <button 
            onClick={handleSave} 
            className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
            title="Save"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
          </button>
          <button 
            onClick={() => setIsEditing(false)} 
            className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="Cancel"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-3">
      <h1 
        onClick={() => setIsEditing(true)}
        className="text-2xl md:text-3xl font-extrabold text-slate-900 cursor-pointer hover:text-indigo-700 transition-colors tracking-tight"
        title="Click to rename"
      >
        {initialName}
      </h1>
      <button 
        onClick={() => setIsEditing(true)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      </button>
    </div>
  );
}