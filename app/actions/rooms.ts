"use server";

import { db } from "@/db";
import { roomAllocations, rooms } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function getAvailableRooms(blockId: number, floorId: number) {
  const allRooms = await db.query.rooms.findMany({
    where: and(eq(rooms.floorId, floorId)),
    with: {
      allocations: {
        where: eq(roomAllocations.status, "approved"),
      },
    },
    orderBy: rooms.roomNumber,
  });

  return allRooms.map((room) => ({
    ...room,
    occupiedCount: room.allocations.length,
    isFull: room.allocations.length >= room.capacity,
  }));
}

export async function requestRoom(roomId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const userId = session.user.id;

  // Check if student already has a pending or approved allocation
  const existingAllocation = await db.query.roomAllocations.findFirst({
    where: and(
      eq(roomAllocations.studentId, userId),
      eq(roomAllocations.status, "pending")
    ),
  });

  if (existingAllocation) {
    throw new Error("You already have a pending room request.");
  }

  // Fetch room details
  const room = await db.query.rooms.findFirst({
    where: eq(rooms.id, roomId),
    with: {
      allocations: {
        where: eq(roomAllocations.status, "approved"),
      },
      floor: {
        with: {
          block: true,
        },
      },
    },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  if (room.allocations.length >= room.capacity) {
    throw new Error("Room is already full.");
  }

  if (!room.isAvailable || room.isUnderMaintenance) {
    throw new Error("Room is not available for booking.");
  }

  // Eligibility Checks
  const user = session.user as any; // Cast to access custom fields

  // Gender check
  if (room.floor.block.gender !== user.gender) {
    throw new Error(`You can only book rooms in the ${user.gender} block.`);
  }

  // Balcony / Single room checks
  if (room.type === "balcony" && user.batchYear !== 2023) {
    throw new Error("Balcony rooms are reserved for the 2023 batch.");
  }

  if (room.type === "single" && room.floor.block.gender === "female" && user.batchYear !== 2023) {
    throw new Error("Single rooms in the girls block are reserved for the 2023 batch.");
  }

  // Insert allocation request
  await db.insert(roomAllocations).values({
    roomId,
    studentId: userId,
    status: "pending",
  });

  revalidatePath("/dashboard/rooms");
  revalidatePath("/dashboard");
}

export async function cancelRequest(allocationId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const allocation = await db.query.roomAllocations.findFirst({
    where: eq(roomAllocations.id, allocationId),
  });

  if (!allocation) {
    throw new Error("Allocation not found");
  }

  if (allocation.studentId !== session.user.id) {
    throw new Error("You can only cancel your own requests.");
  }

  if (allocation.status !== "pending") {
    throw new Error("You can only cancel pending requests.");
  }

  await db.delete(roomAllocations).where(eq(roomAllocations.id, allocationId));

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/rooms");
}
