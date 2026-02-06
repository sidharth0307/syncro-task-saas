import { auth } from "@/auth";
import { redirect } from "next/navigation";
import OnboardingForm from "@/app/components/OnboardingForm"; // Ensure this path is correct

// 1. MUST be 'export default'
// 2. Server Components can be 'async'
export default async function OnboardingPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Safety check for the ID
  if (!session.user?.id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-red-600 gap-4">
        <h1 className="text-2xl font-bold">Session Error</h1>
        <p>Please log out and log back in to refresh your ID.</p>
        <a href="/api/auth/signout" className="underline">Sign Out</a>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-100 transition-all">
        
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="mx-auto h-12 w-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center text-xl font-bold shadow-lg shadow-indigo-200 mb-6">
            S
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Setup Workspace
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Welcome, <span className="font-semibold text-indigo-600">{session.user.name}</span>. Let's get your team set up.
          </p>
        </div>
        
        {/* Form Container */}
        <div className="bg-slate-50/50 p-1 rounded-xl">
          <OnboardingForm userId={session.user.id} />
        </div>
      </div>
    </main>
  );
}