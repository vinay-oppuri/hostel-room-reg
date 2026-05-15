import { auth } from "@/utils/auth";
import { type NextRequest, NextResponse } from "next/server";

export default async function proxy(request: NextRequest) {
    // Check session using the auth API
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    const isAuthPage = request.nextUrl.pathname === "/login";
    const isDashboardPage = request.nextUrl.pathname.startsWith("/dashboard");
    const isOnboardingPage = request.nextUrl.pathname === "/dashboard/onboarding";
    const isAdminPage = request.nextUrl.pathname.startsWith("/admin");

    if (!session) {
        if (isDashboardPage || isAdminPage) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        return NextResponse.next();
    }

    // If user is authenticated and trying to access login, redirect to dashboard
    if (isAuthPage) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Profile Completion Check (Onboarding)
    // Only students need to complete onboarding. Admins can skip.
    const user = session.user as any;
    if (isDashboardPage && user.role === "student" && !user.batchYear && !isOnboardingPage) {
        return NextResponse.redirect(new URL("/dashboard/onboarding", request.url));
    }

    // If profile is already complete, don't let them stay on onboarding page
    if (isOnboardingPage && user.batchYear) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Role-based protection for admin pages
    if (isAdminPage) {
        if (user.role !== "admin") {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/admin/:path*", "/login"],
};
