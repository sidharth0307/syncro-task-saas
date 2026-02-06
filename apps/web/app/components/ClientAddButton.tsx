'use client';

export default function ClientAddButton() {
  const handleClick = () => {
    // This finds the main "Invite" button in the header and clicks it
    const inviteBtn = document.querySelector('button[title="Invite"]') as HTMLElement;
    if (inviteBtn) inviteBtn.click();
  };

  return (
    <button 
      onClick={handleClick}
      className="flex items-center gap-2 pl-1 pr-4 py-1.5 rounded-full border border-dashed border-slate-300 text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all text-xs font-medium"
    >
      <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-lg leading-none pb-0.5 shadow-sm">+</div>
      Invite
    </button>
  );
}