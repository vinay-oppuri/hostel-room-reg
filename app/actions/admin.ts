"use server";

import { db } from "@/db";
import { roomAllocations, rooms } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user || (session.user as any).role !== "admin") {
    throw new Error("Unauthorized: Admin access required");
  }
}

export async function approveAllocation(id: number) {
  await requireAdmin();

  const allocation = await db.query.roomAllocations.findFirst({
    where: eq(roomAllocations.id, id),
  });

  if (!allocation) {
    throw new Error("Allocation not found");
  }

  // Need to check room capacity again before approving
  const room = await db.query.rooms.findFirst({
    where: eq(rooms.id, allocation.roomId),
    with: {
      allocations: {
        where: eq(roomAllocations.status, "approved"),
      },
    },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  if (room.allocations.length >= room.capacity) {
    throw new Error("Room is already at full capacity");
  }

  await db.update(roomAllocations)
    .set({
      status: "approved",
      processedAt: new Date(),
    })
    .where(eq(roomAllocations.id, id));

  revalidatePath("/admin/allocations");
  revalidatePath("/dashboard/rooms");
}

export async function rejectAllocation(id: number) {
  await requireAdmin();

  await db.update(roomAllocations)
    .set({
      status: "rejected",
      processedAt: new Date(),
    })
    .where(eq(roomAllocations.id, id));

  revalidatePath("/admin/allocations");
}

export async function toggleRoomMaintenance(roomId: number, isUnderMaintenance: boolean) {
  await requireAdmin();

  await db.update(rooms)
    .set({ isUnderMaintenance })
    .where(eq(rooms.id, roomId));

  revalidatePath("/admin/rooms");
  revalidatePath("/dashboard/rooms");
}

export async function toggleRoomAvailability(roomId: number, isAvailable: boolean) {
  await requireAdmin();

  await db.update(rooms)
    .set({ isAvailable })
    .where(eq(rooms.id, roomId));

  revalidatePath("/admin/rooms");
  revalidatePath("/dashboard/rooms");
}
