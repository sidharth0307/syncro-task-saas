'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function StatusToggle({ taskId, currentStatus }: { taskId: string, currentStatus: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setLoading(true);

    try {
      // 1. Use the EXACT URL that works in your snippet
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      // 2. Refresh the page to show the new status color
      router.refresh();
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper to change badge color based on selection
  const getColor = (s: string) => {
    switch (s) {
      case 'done': 
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300';
      case 'in-progress': 
        return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-300';
      default: 
        return 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200 hover:border-slate-300';
    }
  };

  return (
    <div className="relative group">
      <select
        value={currentStatus}
        onChange={handleChange}
        disabled={loading}
        className={`
          appearance-none cursor-pointer 
          py-1.5 pl-3 pr-8 rounded-lg text-xs font-bold uppercase tracking-wide border shadow-sm
          focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500/50
          transition-all duration-200 ease-in-out
          ${getColor(currentStatus)}
          ${loading ? 'opacity-50 cursor-wait' : ''}
        `}
      >
        <option value="todo">To Do</option>
        <option value="in-progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      {/* Custom Arrow Icon */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-60 group-hover:opacity-100 transition-opacity">
        <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20">
          <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
        </svg>
      </div>
    </div>
  );
}