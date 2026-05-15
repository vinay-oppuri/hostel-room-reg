"use client";

import { useState } from "react";
import { signIn } from "@/utils/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch (err) {
      toast.error("Failed to connect to Google");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b,transparent_50%)] opacity-30"></div>
      
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/50 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-inner">
            <ShieldCheck className="h-8 w-8 text-indigo-400" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight text-zinc-50">IIIT Raichur</CardTitle>
            <CardDescription className="text-zinc-400">Hostel Room Registration Portal</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-center">
            <p className="text-xs text-indigo-300 font-medium uppercase tracking-widest mb-1">Access Restricted</p>
            <p className="text-sm text-zinc-400">Please use your official institute email address ending with <span className="text-zinc-200 font-bold">@iiitr.ac.in</span></p>
          </div>
          
          <Button 
            className="w-full h-12 bg-white hover:bg-zinc-200 text-zinc-950 font-bold text-lg transition-all shadow-xl shadow-white/5 active:scale-[0.98]"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <svg className="mr-3 h-5 w-5" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
            )}
            Sign in with Google
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-zinc-800 pt-6">
          <p className="text-xs text-zinc-600 uppercase tracking-widest font-bold">
            Authorized Personnel Only
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
