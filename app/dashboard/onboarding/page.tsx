"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";
import { completeOnboarding } from "@/app/actions/onboarding";

export default function OnboardingPage() {
  const [formData, setFormData] = useState({
    batchYear: "",
    gender: "",
    roommateEmail: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.batchYear || !formData.gender) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      await completeOnboarding({
        batchYear: parseInt(formData.batchYear),
        gender: formData.gender as "male" | "female",
        roommateEmail: formData.roommateEmail || undefined,
      });
      toast.success("Profile updated! Welcome to the portal.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#1e1b4b,transparent_70%)] opacity-50"></div>
      
      <Card className="w-full max-w-lg border-zinc-800 bg-zinc-900/60 backdrop-blur-2xl shadow-2xl relative">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
            <Sparkles className="h-6 w-6 text-indigo-400" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight text-zinc-50">Complete Your Profile</CardTitle>
            <CardDescription className="text-zinc-400">Just a few more details to get you started.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batch">Batch Year</Label>
                <Select 
                  onValueChange={(val) => setFormData({...formData, batchYear: val})}
                >
                  <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-zinc-100 h-11">
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2025">2025</SelectItem>
                    <SelectItem value="2026">2026</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select 
                  onValueChange={(val) => setFormData({...formData, gender: val})}
                >
                  <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-zinc-100 h-11">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roommate">Roommate Email Preference (Optional)</Label>
              <Input 
                id="roommate" 
                type="email" 
                placeholder="roommate@iiitr.ac.in" 
                value={formData.roommateEmail}
                onChange={(e) => setFormData({...formData, roommateEmail: e.target.value})}
                className="bg-zinc-800/50 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 h-11 focus-visible:ring-indigo-500"
              />
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-medium pl-1">
                Helps us match you with your requested roommate.
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-zinc-50 font-bold text-lg shadow-lg shadow-indigo-500/20" 
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Complete Setup"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
