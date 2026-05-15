import { db } from "@/db";
import { roomAllocations, rooms, user } from "@/db/schema";
import { count, eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Bed, ClipboardList, CheckCircle } from "lucide-react";

export default async function AdminDashboard() {
  const [studentsCount] = await db.select({ value: count() }).from(user).where(eq(user.role, "student"));
  const [roomsCount] = await db.select({ value: count() }).from(rooms);
  const [pendingCount] = await db.select({ value: count() }).from(roomAllocations).where(eq(roomAllocations.status, "pending"));
  const [approvedCount] = await db.select({ value: count() }).from(roomAllocations).where(eq(roomAllocations.status, "approved"));

  const stats = [
    { title: "Total Students", value: studentsCount.value, icon: Users, color: "text-blue-400" },
    { title: "Total Rooms", value: roomsCount.value, icon: Bed, color: "text-purple-400" },
    { title: "Pending Requests", value: pendingCount.value, icon: ClipboardList, color: "text-amber-400" },
    { title: "Approved Allocations", value: approvedCount.value, icon: CheckCircle, color: "text-emerald-400" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Admin Overview</h1>
        <p className="text-zinc-400">Key metrics for hostel management.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-zinc-800 bg-zinc-900/40">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Quick Actions or Recent Activity could go here */}
    </div>
  );
}
