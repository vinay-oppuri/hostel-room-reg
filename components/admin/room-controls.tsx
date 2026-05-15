"use client";

import { Switch } from "@/components/ui/switch";
import { toggleRoomMaintenance, toggleRoomAvailability } from "@/app/actions/admin";
import { toast } from "sonner";
import { useState } from "react";

export function RoomMaintenanceControl({ roomId, initialValue }: { roomId: number, initialValue: boolean }) {
  const [isPending, setIsPending] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setIsPending(true);
    try {
      await toggleRoomMaintenance(roomId, checked);
      toast.success(`Room maintenance ${checked ? "enabled" : "disabled"}`);
    } catch (err) {
      toast.error("Failed to update maintenance status");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Switch 
        checked={initialValue} 
        onCheckedChange={handleToggle}
        disabled={isPending}
      />
      <span className={`text-[10px] font-bold uppercase tracking-widest ${initialValue ? 'text-amber-500' : 'text-zinc-600'}`}>
        {initialValue ? 'UNDER REPAIR' : 'STABLE'}
      </span>
    </div>
  );
}

export function RoomVisibilityControl({ roomId, initialValue }: { roomId: number, initialValue: boolean }) {
  const [isPending, setIsPending] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setIsPending(true);
    try {
      await toggleRoomAvailability(roomId, checked);
      toast.success(`Room is now ${checked ? "visible" : "hidden"}`);
    } catch (err) {
      toast.error("Failed to update visibility");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Switch 
        checked={initialValue} 
        onCheckedChange={handleToggle}
        disabled={isPending}
      />
      <span className="text-xs text-zinc-300">{initialValue ? 'Public' : 'Hidden'}</span>
    </div>
  );
}
