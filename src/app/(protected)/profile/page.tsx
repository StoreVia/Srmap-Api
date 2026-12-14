"use client";
import { toTitleCase } from "@/shared/utils/functions";
import { useStudentData } from "@/context/StudentContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Profile() {
  const { profile } = useStudentData();
  const name = toTitleCase(profile?.studentName || "");
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]).join("");
  const details = [
    ["Institution", profile?.institution],
    ["Department", profile?.program],
    ["Semester", profile?.semester],
    ["Section", profile?.section],
    ["Date of birth", profile?.dob],
    ["Gender", profile?.gender],
  ];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      <Card className="flex items-center justify-center">
        <CardHeader className="items-center text-center">
          <Avatar className="mb-4 size-24 ring-1 ring-white/10">
            {profile?.picture && <AvatarImage src={profile.picture} alt="" className="object-cover" />}
            <AvatarFallback className="bg-blue-400/10 text-2xl font-semibold text-blue-200">{initials}</AvatarFallback>
          </Avatar>
          <CardTitle>{name}</CardTitle>
          <CardDescription>{profile?.registerNo}</CardDescription>
        </CardHeader>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Student details</CardTitle>
          <CardDescription>From the SRM AP student portal</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-5 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0 border-t pt-3">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-words font-medium">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
