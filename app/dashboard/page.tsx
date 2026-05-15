import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { db } from "@/db";
import { roomAllocations, rooms, floors, hostelBlocks } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bed, MapPin, Calendar, User, AlertCircle } from "lucide-react";
import Link from "next/link";
import { cancelRequest } from "@/app/actions/rooms";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;

  const allocation = await db.query.roomAllocations.findFirst({
    where: eq(roomAllocations.studentId, session.user.id),
    with: {
      room: {
        with: {
          floor: {
            with: {
              block: true
            }
          }
        }
      }
    },
    orderBy: [desc(roomAllocations.requestedAt)]
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Welcome, {session.user.name}</h1>
        <p className="text-zinc-400">Manage your hostel room allocation and status.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Registration Status Card */}
        <Card className="border-zinc-800 bg-zinc-900/40 col-span-full lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Your Allocation Status</CardTitle>
                <CardDescription>Current status of your room request</CardDescription>
              </div>
              {allocation ? (
                <Badge 
                  className={
                    allocation.status === "approved" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                    allocation.status === "pending" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                    "bg-rose-500/10 text-rose-500 border-rose-500/20"
                  }
                >
                  {allocation.status.toUpperCase()}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-zinc-500 border-zinc-800">NO REQUEST FOUND</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {allocation ? (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-zinc-300">
                    <Bed className="h-5 w-5 text-indigo-400" />
                    <span>Room {allocation.room.roomNumber} ({allocation.room.type})</span>
                  </div>
                  <div className="flex items-center gap-3 text-zinc-300">
                    <MapPin className="h-5 w-5 text-indigo-400" />
                    <span>{allocation.room.floor.block.name}, {allocation.room.floor.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-zinc-300">
                    <Calendar className="h-5 w-5 text-indigo-400" />
                    <span>Requested on {new Date(allocation.requestedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex flex-col justify-end gap-3">
                  {allocation.status === "pending" && (
                    <form action={async () => {
                      "use server";
                      await cancelRequest(allocation.id);
                    }}>
                      <Button variant="outline" className="w-full border-zinc-700 hover:bg-rose-950 hover:text-rose-400 hover:border-rose-900 transition-all">
                        Cancel Request
                      </Button>
                    </form>
                  )}
                  {allocation.status === "approved" && (
                    <p className="text-sm text-emerald-500 font-medium flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" />
                      Your allocation has been confirmed by admin.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-zinc-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-zinc-300">No active room request</p>
                  <p className="text-sm text-zinc-500">You haven't selected a room yet.</p>
                </div>
                <Link 
                  href="/dashboard/rooms" 
                  className={cn(buttonVariants({ variant: "default" }), "bg-indigo-600 hover:bg-indigo-500")}
                >
                  Browse Available Rooms
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profile Card */}
        <Card className="border-zinc-800 bg-zinc-900/40">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              Student Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Batch</span>
              <span className="text-zinc-300">{(session.user as any).batchYear}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Gender</span>
              <span className="text-zinc-300 text-capitalize">{(session.user as any).gender}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Roommate Preference</span>
              <span className="text-zinc-300 truncate max-w-[150px]">{(session.user as any).roommateEmail || "Not specified"}</span>
            </div>
            <div className="pt-2">
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-3/4 rounded-full"></div>
              </div>
              <p className="text-[10px] text-zinc-600 mt-1 uppercase tracking-wider font-bold">Registration Progress</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
