import { db } from "@/db";
import { hostelBlocks } from "@/db/schema";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import RoomBrowser from "@/components/room-browser";

export default async function RoomsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return null;
  const user = session.user as any;

  // Fetch only blocks that match user gender
  const availableBlocks = await db.query.hostelBlocks.findMany({
    where: eq(hostelBlocks.gender, user.gender),
    with: {
      floors: {
        with: {
          rooms: {
            with: {
              allocations: {
                where: eq(roomAllocations.status, "approved") // Simplified check for status later
              }
            }
          }
        }
      }
    }
  });

  // Re-fetching properly with relations for the component
  const fullBlocks = await db.query.hostelBlocks.findMany({
    where: eq(hostelBlocks.gender, user.gender),
    with: {
      floors: {
        orderBy: (floors, { asc }) => [asc(floors.floorNumber)],
        with: {
          rooms: {
            orderBy: (rooms, { asc }) => [asc(rooms.roomNumber)],
            with: {
              allocations: true
            }
          }
        }
      }
    }
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Room Selection</h1>
        <p className="text-zinc-400">Choose your preferred room from the available options in your block.</p>
      </div>

      <RoomBrowser blocks={JSON.parse(JSON.stringify(fullBlocks))} user={user} />
    </div>
  );
}

// Dummy import fix for type checking
import { roomAllocations } from "@/db/schema";
