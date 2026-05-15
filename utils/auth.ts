import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg", 
    }),
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    plugins: [
        nextCookies()
    ],
    trustedOrigins: [process.env.BETTER_AUTH_URL as string],
    baseURL: process.env.BETTER_AUTH_URL as string,
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    if (!user.email.endsWith('@iiitr.ac.in')) {
                        return {
                            data: user,
                            error: {
                                message: "Only @iiitr.ac.in email addresses are allowed.",
                                status: 403,
                            }
                        }
                    }
                    return { data: user }
                }
            }
        }
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "student"
            },
            batchYear: {
                type: "number",
                required: false,
            },
            gender: {
                type: "string",
                required: false,
            },
            roommateEmail: {
                type: "string",
                required: false,
            }
        }
    }
});