import AddTaskModal from '@/app/components/AddTaskModal';
import DangerZone from '@/app/components/DangerZone';
import DeleteTaskButton from '@/app/components/DeleteTaskButton';
import EditableOrgName from '@/app/components/EditableOrgName';
import StatusToggle from '@/app/components/StatusToggle';
import { notFound, redirect } from 'next/navigation';
import { auth } from "@/auth";
import InviteMember from '@/app/components/InviteMember';
import LogoutButton from '@/app/components/LogoutButton';
import Link from 'next/link';
import RemoveMember from '@/app/components/RemoveMember';
import DashboardClientWrapper from '@/app/components/DashboardClientWrapper';

async function getOrgData(slug: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(`${apiUrl}/organizations/${slug}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Org fetch error:", error);
    return null;
  }
}

async function getTasks(slug: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(`${apiUrl}/organizations/${slug}/tasks`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error("Tasks fetch error:", error);
    return [];
  }
}

export default async function DashboardPage({ params }:{ params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();

  if (!session || !session.user || !session.user.id) {
    redirect("/login");
  }

  // 2. Now TypeScript knows 'session.user.id' is definitely a string
  const userId = session.user.id;

  const [orgRes, tasks] = await Promise.all([
    getOrgData(slug),
    getTasks(slug)
  ]);

  if (!orgRes || !orgRes.data) notFound();

  const org = orgRes.data;

  const isOwner = org.owner?._id === userId || org.owner ===userId;

  const allMembers = [org.owner, ...(org.members || [])];

  const completedTasks = tasks.filter((t: any) => t.status === 'done').length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  
  return (
    <DashboardClientWrapper 
       slug={slug} 
       orgId={org._id} 
       userId={userId}
       userName={session.user.name || 'User'}
    >
    <div className="min-h-screen bg-slate-50 pb-20 items-justify-center">
      {/* 1. Sticky Header with Glass Effect */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <div>
              <EditableOrgName initialName={org.name} slug={slug} />
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-500 border border-slate-200">
                  ID: {slug}
                </span>
                {isOwner && <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">OWNER</span>}
                 {isOwner && <DangerZone slug={slug} userId={userId} />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:block text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Logged in as</p>
              <p className="text-sm font-semibold text-slate-700">{session.user.email}</p>
            </div>
            
            <div className="flex items-center gap-3">
              {isOwner && <InviteMember slug={slug} userId={userId} />}
              <div className="h-8 w-px bg-slate-200 mx-1"></div>
              <LogoutButton />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* 2. Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          
          {/* Card: Progress & Tasks */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <svg className="w-24 h-24 text-indigo-600" fill="currentColor" viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
            </div>
            
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Workspace Progress</h3>
            
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900">{progress}%</span>
              <span className="text-sm text-slate-500 font-medium">completed</span>
            </div>
            
            <div className="w-full bg-slate-100 h-2 mt-4 rounded-full overflow-hidden">
               <div 
                 className="bg-indigo-500 h-full rounded-full transition-all duration-1000 ease-out" 
                 style={{ width: `${progress}%` }}
               ></div>
            </div>
            
            <p className="text-xs text-slate-400 mt-2 font-medium">
              {completedTasks} of {tasks.length} tasks done
            </p>
          </div>

          {/* Card: Team Members */}
          <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Team Members ({allMembers.length})</h3>
            <div className="flex flex-wrap gap-3">
              {allMembers.map((m: any) => {
                 // Calculate tasks for RemoveMember logic
                 const activeTasksCount = tasks.filter((t: any) => t.assignedTo?._id === m._id && t.status !== 'done').length;
                 
                 return (
                    <div key={m._id} className="flex items-center gap-3 bg-slate-50 pl-1 pr-4 py-1.5 rounded-full border border-slate-100 transition hover:border-indigo-200 hover:shadow-sm group cursor-default">
                      <div className="w-8 h-8 rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-sm group-hover:scale-105 transition-transform">
                        {m.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700 leading-none">{m.name}</span>
                        {m._id === org.owner._id ? (
                          <span className="text-[9px] font-bold text-indigo-500 uppercase mt-0.5">Owner</span>
                        ) : (
                          <span className="text-[9px] text-slate-400 mt-0.5">Member</span>
                        )}
                      </div>
                      
                      {/* Integrated Remove Feature */}
                      {isOwner && m._id !== userId && (
                        <div className="ml-1 border-l border-slate-200 pl-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <RemoveMember 
                             slug={slug}
                             memberId={m._id}
                             memberName={m.name}
                             activeTasksCount={activeTasksCount}
                             otherMembers={allMembers.filter((u: any) => u._id !== m._id)}
                           />
                        </div>
                      )}
                    </div>
                 );
              })}
            </div>
          </div>
        </div>

        {/* 3. Tasks Section */}
        <div>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Task Board</h2>
              <p className="text-slate-500 text-sm mt-1">Manage assignments and track progress.</p>
            </div>
            {isOwner && <AddTaskModal orgSlug={slug} userId={userId} members={org.members} />}
          </div>

          <div className="space-y-4">
            {tasks.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                 <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                   <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                 </div>
                 <h3 className="text-lg font-medium text-slate-900">No tasks found</h3>
                 <p className="text-slate-500">Get started by creating a new task above.</p>
               </div>
            ) : (
               tasks.map((task: any) => {
                const isAssignedToMe = task.assignedTo?._id === userId;
                return (
                  <div 
                    key={task._id} 
                    className={`group relative bg-white p-5 rounded-2xl border transition-all duration-200 hover:shadow-md
                      ${isAssignedToMe ? 'border-indigo-200 bg-indigo-50/10' : 'border-slate-200 hover:border-indigo-300'}
                    `}
                  >
                    {isAssignedToMe && (
                      <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl shadow-sm">
                        ASSIGNED TO YOU
                      </div>
                    )}

                    <div className="flex flex-col md:flex-row justify-between gap-6">
                      {/* Left: Content */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                           {/* Status Indicator Dot */}
                           <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${task.status === 'done' ? 'bg-green-500' : task.status === 'in-progress' ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                           <h3 className={`text-lg font-bold text-slate-900 ${task.status === 'done' && 'line-through text-slate-400 decoration-2 decoration-slate-300'}`}>
                             {task.title}
                           </h3>
                        </div>
                        
                        {task.description && (
                          <p className="text-sm text-slate-500 mb-4 pl-5.5 line-clamp-2 max-w-2xl">{task.description}</p>
                        )}
                        
                        {/* Metadata Row */}
                        <div className="flex flex-wrap items-center gap-4 pl-5.5">
                          {/* Assignee */}
                          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            {task.assignedTo?.name || 'Unassigned'}
                          </div>

                          {/* Due Date */}
                          <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border ${
                              task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
                              ? 'bg-red-50 text-red-600 border-red-100' 
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                            }`}>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Due Date'}
                          </div>

                          {/* Assigned Date */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 px-2 py-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {new Date(task.assignedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-4 pl-5.5 md:pl-0 self-start md:self-center">
                        <StatusToggle taskId={task._id} currentStatus={task.status}/>
                        
                        {isOwner && (
                          <div className="opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                            <DeleteTaskButton taskId={task._id} userId={userId} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
    </DashboardClientWrapper>
  );
}