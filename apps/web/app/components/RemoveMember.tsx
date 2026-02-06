'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Member {
  _id: string;
  name: string;
}

interface RemoveMemberProps {
  slug: string;
  memberId: string;
  memberName: string;
  activeTasksCount: number;
  otherMembers: Member[];
}

export default function RemoveMember({ slug, memberId, memberName, activeTasksCount, otherMembers }: RemoveMemberProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [actionType, setActionType] = useState<'unassign' | 'migrate'>('unassign');
  const [migrateTo, setMigrateTo] = useState(otherMembers[0]?._id || '');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleRemove = async () => {
    setIsLoading(true);

    try {
      // 1. Prepare Request Body
      const body: any = { memberId };
      
      // If user has active tasks, we include instructions
      if (activeTasksCount > 0) {
        body.action = actionType; // 'unassign' | 'migrate'
        if (actionType === 'migrate') {
            body.newAssigneeId = migrateTo;
        }
      }

      // 2. Call API
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/organizations/${slug}/members`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Failed to remove member');

      router.refresh();
      setIsOpen(false);
    } catch (error) {
      alert('Error removing member');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. SAFE STATE: Immediate Removal Logic
  if (activeTasksCount === 0) {
    return (
      <button 
        onClick={() => {
            if(confirm(`Are you sure you want to remove ${memberName}?`)) handleRemove();
        }}
        disabled={isLoading}
        className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
        title="Remove Member"
      >
        {isLoading ? (
           <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        ) : (
           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        )}
      </button>
    );
  }

  // 2. UNSAFE STATE: Modal Trigger
  // 1. SAFE STATE: Immediate Removal Logic
  if (activeTasksCount === 0) {
    return (
      <button 
        onClick={() => {
            if(confirm(`Are you sure you want to remove ${memberName}?`)) handleRemove();
        }}
        disabled={isLoading}
        className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition-all duration-200"
        title="Remove Member"
      >
        {isLoading ? (
           <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        ) : (
           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        )}
      </button>
    );
  }

  // 2. UNSAFE STATE: Modal Trigger
  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl transition-all duration-200"
        title="Remove Member"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
      </button>

      {/* MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
            
            {/* Header */}
            <div className="p-6 pb-0 flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Remove {memberName}?</h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  This user has <span className="font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">{activeTasksCount} active tasks</span>. 
                  Please select how you want to handle them before removal.
                </p>
              </div>
            </div>

            {/* Options Body */}
            <div className="px-6 py-2 space-y-3">
               {/* Option 1: Unassign */}
               <label className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${actionType === 'unassign' ? 'bg-indigo-50/50 border-indigo-500 shadow-sm ring-1 ring-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'}`}>
                 <div className="relative flex items-center">
                    <input 
                      type="radio" 
                      name="action" 
                      value="unassign" 
                      checked={actionType === 'unassign'} 
                      onChange={() => setActionType('unassign')}
                      className="peer h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                 </div>
                 <div className="flex flex-col">
                   <span className={`text-sm font-bold transition-colors ${actionType === 'unassign' ? 'text-indigo-900' : 'text-slate-700'}`}>Unassign Tasks</span>
                   <span className="text-xs text-slate-500">Tasks will remain but become unassigned.</span>
                 </div>
               </label>

               {/* Option 2: Migrate */}
               <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${actionType === 'migrate' ? 'bg-indigo-50/50 border-indigo-500 shadow-sm ring-1 ring-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'}`}>
                 <div className="relative flex items-center mt-1">
                    <input 
                      type="radio" 
                      name="action" 
                      value="migrate" 
                      checked={actionType === 'migrate'} 
                      onChange={() => setActionType('migrate')}
                      className="h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                 </div>
                 <div className="w-full">
                   <span className={`text-sm font-bold block mb-2 transition-colors ${actionType === 'migrate' ? 'text-indigo-900' : 'text-slate-700'}`}>Migrate to another member</span>
                   <div className="relative">
                     <select 
                       value={migrateTo}
                       onChange={(e) => {
                           setMigrateTo(e.target.value);
                           setActionType('migrate'); 
                       }}
                       disabled={otherMembers.length === 0}
                       className="w-full appearance-none bg-white border border-slate-200 text-slate-900 rounded-xl pl-3 pr-8 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm cursor-pointer shadow-sm disabled:opacity-60 disabled:bg-slate-50"
                     >
                       {otherMembers.length === 0 ? <option>No other members available</option> : otherMembers.map(m => (
                         <option key={m._id} value={m._id}>{m.name}</option>
                       ))}
                     </select>
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                     </div>
                   </div>
                 </div>
               </label>
            </div>

            {/* Footer */}
            <div className="p-6 mt-2 flex gap-3 justify-end border-t border-slate-100 bg-slate-50/50">
              <button 
                onClick={() => setIsOpen(false)}
                className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleRemove}
                disabled={isLoading || (actionType === 'migrate' && !migrateTo)}
                className="px-6 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-lg shadow-red-200 hover:shadow-red-300 disabled:opacity-50 disabled:shadow-none transition-all active:scale-95"
              >
                {isLoading ? 'Processing...' : 'Confirm Removal'}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}