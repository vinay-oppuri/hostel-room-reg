"use server";

import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function completeOnboarding(data: {
  batchYear: number;
  gender: "male" | "female";
  roommateEmail?: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  await db.update(user)
    .set({
      batchYear: data.batchYear,
      gender: data.gender,
      roommateEmail: data.roommateEmail,
      updatedAt: new Date(),
    })
    .where(eq(user.id, session.user.id));

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/rooms");
}
