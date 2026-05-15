import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, 
  Users, 
  BedDouble, 
  ClipboardList, 
  ArrowLeft,
  LayoutDashboard
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r border-zinc-800 bg-zinc-900/50 backdrop-blur-md md:flex">
        <div className="flex h-16 items-center border-b border-zinc-800 px-6 bg-indigo-600/10">
          <ShieldCheck className="mr-2 h-5 w-5 text-indigo-400" />
          <span className="text-sm font-bold uppercase tracking-[0.1em] text-indigo-400">Admin Portal</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-50"
          >
            <LayoutDashboard className="h-5 w-5" />
            Dashboard
          </Link>
          <Link
            href="/admin/allocations"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-50"
          >
            <ClipboardList className="h-5 w-5" />
            Allocations
          </Link>
          <Link
            href="/admin/rooms"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-50"
          >
            <BedDouble className="h-5 w-5" />
            Rooms
          </Link>
          <Link
            href="/admin/students"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-50"
          >
            <Users className="h-5 w-5" />
            Students
          </Link>
        </nav>
        <div className="p-4 space-y-2">
           <Link 
            href="/dashboard"
            className={cn(buttonVariants({ variant: "ghost" }), "w-full justify-start text-zinc-500 hover:text-zinc-100")}
           >
              <ArrowLeft className="mr-3 h-5 w-5" />
              User Dashboard
            </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
