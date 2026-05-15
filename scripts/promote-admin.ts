import { db } from "../db";
import { user } from "../db/schema";
import { eq } from "drizzle-orm";
import * as dotenv from "dotenv";

dotenv.config();

async function promote(email: string) {
    if (!email) {
        console.error("Please provide an email address.");
        process.exit(1);
    }

    console.log(`Promoting ${email} to admin...`);
    
    const result = await db.update(user)
        .set({ role: "admin" })
        .where(eq(user.email, email))
        .returning();

    if (result.length === 0) {
        console.error(`User with email ${email} not found. Make sure they have logged in at least once.`);
    } else {
        console.log(`Successfully promoted ${email} to admin!`);
    }
}

const email = process.argv[2];
promote(email).then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
});
