import { db } from "@/db";
import { rooms } from "@/db/schema";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RoomMaintenanceControl, RoomVisibilityControl } from "@/components/admin/room-controls";

export default async function AdminRoomsPage() {
  const allRooms = await db.query.rooms.findMany({
    with: {
      floor: {
        with: {
          block: true
        }
      },
      allocations: true
    },
    orderBy: [rooms.roomNumber]
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Room Management</h1>
        <p className="text-zinc-400">Mark rooms as unavailable or under maintenance.</p>
      </div>

      <Card className="border-zinc-800 bg-zinc-900/40">
        <CardHeader>
          <CardTitle>Hostel Rooms</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-zinc-800/50">
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Room No.</TableHead>
                <TableHead className="text-zinc-400">Block / Floor</TableHead>
                <TableHead className="text-zinc-400">Type</TableHead>
                <TableHead className="text-zinc-400">Occupancy</TableHead>
                <TableHead className="text-zinc-400">Maintenance</TableHead>
                <TableHead className="text-zinc-400">Availability</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allRooms.map((room) => {
                const approvedCount = room.allocations.filter(a => a.status === "approved").length;
                return (
                  <TableRow key={room.id} className="border-zinc-800 hover:bg-zinc-800/20 transition-colors">
                    <TableCell className="font-bold text-zinc-100">{room.roomNumber}</TableCell>
                    <TableCell className="text-zinc-400">
                      {room.floor.block.name} / {room.floor.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-capitalize border-zinc-700">
                        {room.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1">
                          {Array.from({ length: room.capacity }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`h-2.5 w-2.5 rounded-full border border-zinc-900 ${i < approvedCount ? 'bg-indigo-500' : 'bg-zinc-800'}`} 
                            />
                          ))}
                        </div>
                        <span className="text-xs text-zinc-500">{approvedCount}/{room.capacity}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <RoomMaintenanceControl roomId={room.id} initialValue={room.isUnderMaintenance} />
                    </TableCell>
                    <TableCell>
                      <RoomVisibilityControl roomId={room.id} initialValue={room.isAvailable} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
