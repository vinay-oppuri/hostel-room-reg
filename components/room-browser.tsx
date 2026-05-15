"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Info, User, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { requestRoom } from "@/app/actions/rooms";
import { cn } from "@/lib/utils";

export default function RoomBrowser({ blocks, user }: { blocks: any[], user: any }) {
  const [selectedBlockId, setSelectedBlockId] = useState(blocks[0]?.id.toString());
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [isBooking, setIsBooking] = useState(false);

  const currentBlock = blocks.find(b => b.id.toString() === selectedBlockId);

  const handleBookRoom = async () => {
    if (!selectedRoom) return;
    
    setIsBooking(true);
    try {
      await requestRoom(selectedRoom.id);
      toast.success("Room request submitted successfully!");
      setSelectedRoom(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to book room");
    } finally {
      setIsBooking(false);
    }
  };

  const getRoomStatus = (room: any) => {
    if (room.isUnderMaintenance) return "maintenance";
    if (!room.isAvailable) return "unavailable";
    
    const approvedCount = room.allocations.filter((a: any) => a.status === "approved").length;
    if (approvedCount >= room.capacity) return "full";
    
    const userPending = room.allocations.find((a: any) => a.studentId === user.id && a.status === "pending");
    if (userPending) return "pending";
    
    return "available";
  };

  const isEligible = (room: any) => {
    if (room.type === "balcony" && user.batchYear !== 2023) return false;
    if (room.type === "single" && currentBlock.gender === "female" && user.batchYear !== 2023) return false;
    return true;
  };

  return (
    <div className="space-y-6">
      {/* Block Selector */}
      <div className="flex flex-wrap gap-2">
        {blocks.map((block) => (
          <Button
            key={block.id}
            variant={selectedBlockId === block.id.toString() ? "default" : "outline"}
            className={cn(
              "border-zinc-800 transition-all",
              selectedBlockId === block.id.toString() ? "bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20" : "bg-zinc-900/50 hover:bg-zinc-800"
            )}
            onClick={() => setSelectedBlockId(block.id.toString())}
          >
            {block.name}
          </Button>
        ))}
      </div>

      {currentBlock && (
        <Tabs key={selectedBlockId} defaultValue={currentBlock.floors[0]?.id.toString()} className="w-full">
          <TabsList className="bg-zinc-900 border border-zinc-800 p-1 mb-8 overflow-x-auto justify-start h-auto w-full md:w-auto">
            {currentBlock.floors.map((floor: any) => (
              <TabsTrigger 
                key={floor.id} 
                value={floor.id.toString()}
                className="data-[state=active]:bg-zinc-800 data-[state=active]:text-zinc-50 px-6 py-2"
              >
                {floor.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {currentBlock.floors.map((floor: any) => (
            <TabsContent key={floor.id} value={floor.id.toString()} className="mt-0">
              <div className="relative border border-zinc-800 rounded-3xl bg-zinc-900/20 p-8 md:p-12 overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
                 
                 {/* Legend */}
                 <div className="flex flex-wrap gap-6 mb-12 justify-center border-b border-zinc-800/50 pb-8">
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-sm bg-emerald-500/20 border border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.2)]"></div>
                      <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-sm bg-rose-500/20 border border-rose-500/50 shadow-[0_0_8px_rgba(244,63,94,0.2)]"></div>
                      <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Full</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-sm bg-amber-500/20 border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.2)]"></div>
                      <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Requested</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-sm bg-zinc-800 border border-zinc-700"></div>
                      <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Maintenance</span>
                    </div>
                    <div className="flex items-center gap-2 ml-4 border-l border-zinc-800 pl-4">
                      <div className="h-2 w-2 rounded-full bg-blue-400"></div>
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Balcony</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-purple-400"></div>
                      <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Single</span>
                    </div>
                 </div>

                 {/* Movie Seat Grid Layout */}
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 max-w-5xl mx-auto">
                    {floor.rooms.map((room: any) => {
                      const status = getRoomStatus(room);
                      const eligible = isEligible(room);
                      const approvedCount = room.allocations.filter((a: any) => a.status === "approved").length;

                      return (
                        <button
                          key={room.id}
                          disabled={status === "maintenance" || status === "unavailable"}
                          onClick={() => setSelectedRoom({...room, status, eligible})}
                          className={cn(
                            "group relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 border-2",
                            status === "available" && "bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/20 hover:scale-105",
                            status === "full" && "bg-rose-500/10 border-rose-500/20 opacity-60 cursor-not-allowed",
                            status === "pending" && "bg-amber-500/10 border-amber-500/20 hover:border-amber-500/50 hover:scale-105",
                            status === "maintenance" && "bg-zinc-900 border-zinc-800 opacity-40 cursor-not-allowed",
                            !eligible && status === "available" && "grayscale opacity-50"
                          )}
                        >
                          <span className="text-lg font-bold tracking-tight">{room.roomNumber.split('-')[1]}</span>
                          
                          {/* Occupancy dots */}
                          <div className="flex gap-1.5 mt-1">
                            {Array.from({ length: room.capacity }).map((_, i) => (
                              <div 
                                key={i} 
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full transition-colors duration-500",
                                  i < approvedCount ? "bg-rose-500" : "bg-zinc-700"
                                )}
                              />
                            ))}
                          </div>

                          {room.type !== "standard" && (
                            <div className="absolute top-2 right-2">
                               <div className={cn(
                                 "h-2 w-2 rounded-full",
                                 room.type === "balcony" ? "bg-blue-400 shadow-[0_0_6px_rgba(96,165,250,0.5)]" : "bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.5)]"
                               )} />
                            </div>
                          )}

                          {!eligible && status === "available" && (
                             <AlertTriangle className="absolute bottom-2 h-4 w-4 text-amber-500/50" />
                          )}
                        </button>
                      );
                    })}
                 </div>

                 <div className="mt-12 flex justify-center">
                    <div className="px-6 py-2 bg-zinc-900/50 rounded-full border border-zinc-800 text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">
                      Top View Visualization
                    </div>
                 </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Room Detail Dialog */}
      <Dialog open={!!selectedRoom} onOpenChange={() => setSelectedRoom(null)}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-50 max-w-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center justify-between">
              <span>Room {selectedRoom?.roomNumber}</span>
              <Badge variant="outline" className="text-capitalize border-zinc-800">{selectedRoom?.type} Room</Badge>
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Review details before requesting allocation.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Capacity</span>
                <p className="text-xl font-semibold flex items-center gap-2">
                  <User className="h-5 w-5 text-indigo-400" />
                  {selectedRoom?.capacity} Persons
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-1">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Status</span>
                <p className={cn(
                  "text-xl font-semibold flex items-center gap-2",
                  selectedRoom?.status === "available" ? "text-emerald-500" :
                  selectedRoom?.status === "pending" ? "text-amber-500" : "text-rose-500"
                )}>
                  {selectedRoom?.status === "available" ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                  {selectedRoom?.status === "available" ? "Available" : 
                   selectedRoom?.status === "pending" ? "Requested" : "Full"}
                </p>
              </div>
            </div>

            {!selectedRoom?.eligible && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-4">
                <Info className="h-5 w-5 text-rose-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-rose-500 uppercase tracking-tight">Not Eligible</p>
                  <p className="text-xs text-rose-200/60 leading-relaxed">
                    This room is reserved for students from the 2023 batch.
                  </p>
                </div>
              </div>
            )}
            
            {selectedRoom?.status === "pending" && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-4">
                <CheckCircle2 className="h-5 w-5 text-amber-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-amber-500 uppercase tracking-tight">Request Active</p>
                  <p className="text-xs text-amber-200/60 leading-relaxed">
                    You have already requested this room. Please wait for admin approval.
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="sm:justify-between gap-4">
            <Button variant="ghost" onClick={() => setSelectedRoom(null)} className="text-zinc-500 hover:text-zinc-300">
              Close
            </Button>
            {selectedRoom?.eligible && selectedRoom?.status === "available" && (
              <Button 
                onClick={handleBookRoom} 
                disabled={isBooking}
                className="bg-indigo-600 hover:bg-indigo-500 text-zinc-50 shadow-lg shadow-indigo-500/20 px-8"
              >
                {isBooking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Request Room"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
