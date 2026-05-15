import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, GraduationCap } from "lucide-react";

export default async function AdminStudentsPage() {
  const students = await db.query.user.findMany({
    where: eq(user.role, "student"),
    orderBy: [user.name]
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Student Directory</h1>
        <p className="text-zinc-400">List of all registered students and their details.</p>
      </div>

      <Card className="border-zinc-800 bg-zinc-900/40">
        <CardHeader>
          <CardTitle>Registered Students</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-zinc-800/50">
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Batch</TableHead>
                <TableHead className="text-zinc-400">Gender</TableHead>
                <TableHead className="text-zinc-400">Roommate Pref</TableHead>
                <TableHead className="text-zinc-400">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id} className="border-zinc-800 hover:bg-zinc-800/20 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-indigo-400 border border-zinc-700">
                        {student.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-zinc-200">{student.name}</span>
                        <span className="text-xs text-zinc-500">{student.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <GraduationCap className="h-4 w-4 text-zinc-500" />
                      {student.batchYear}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-capitalize border-zinc-800 text-zinc-400">
                      {student.gender}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-400 text-sm max-w-[150px] truncate">
                    {student.roommateEmail || "—"}
                  </TableCell>
                  <TableCell className="text-zinc-500 text-xs">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
