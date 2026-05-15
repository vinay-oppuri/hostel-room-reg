import { db } from "@/db";
import { roomAllocations, rooms, user } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Clock, User as UserIcon } from "lucide-react";
import { approveAllocation, rejectAllocation } from "@/app/actions/admin";

export default async function AllocationsPage() {
  const allocations = await db.query.roomAllocations.findMany({
    with: {
      student: true,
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
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Room Allocations</h1>
        <p className="text-zinc-400">Review and manage student room requests.</p>
      </div>

      <Card className="border-zinc-800 bg-zinc-900/40">
        <CardHeader>
          <CardTitle>All Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-zinc-800/50">
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Student</TableHead>
                <TableHead className="text-zinc-400">Room</TableHead>
                <TableHead className="text-zinc-400">Hostel</TableHead>
                <TableHead className="text-zinc-400">Date</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-right text-zinc-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations.map((item) => (
                <TableRow key={item.id} className="border-zinc-800 hover:bg-zinc-800/20 transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-zinc-200">{item.student.name}</span>
                      <span className="text-xs text-zinc-500">{item.student.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-zinc-800/50 border-zinc-700">
                      {item.room.roomNumber}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-300">
                    {item.room.floor.block.name}, {item.room.floor.name}
                  </TableCell>
                  <TableCell className="text-zinc-400 text-sm">
                    {new Date(item.requestedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={
                        item.status === "approved" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                        item.status === "pending" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                        "bg-rose-500/10 text-rose-500 border-rose-500/20"
                      }
                    >
                      {item.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {item.status === "pending" && (
                      <div className="flex justify-end gap-2">
                        <form action={async () => {
                          "use server";
                          await approveAllocation(item.id);
                        }}>
                          <Button size="icon" variant="outline" className="h-8 w-8 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500 hover:text-zinc-950">
                            <Check className="h-4 w-4" />
                          </Button>
                        </form>
                        <form action={async () => {
                          "use server";
                          await rejectAllocation(item.id);
                        }}>
                          <Button size="icon" variant="outline" className="h-8 w-8 border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-zinc-950">
                            <X className="h-4 w-4" />
                          </Button>
                        </form>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {allocations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-zinc-500">
                    No room requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
