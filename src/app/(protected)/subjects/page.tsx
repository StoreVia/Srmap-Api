"use client";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { useStudentData } from "@/context/StudentContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  BookOpen,
  User,
  MapPin,
  Layers,
  Hash,
  GraduationCap,
  ExternalLink
} from "lucide-react";

const Subjects = () => {
  const { subjects } = useStudentData();

  return (
    <div className="h-full flex flex-col space-y-4">

      <Card className="border-blue-300/20 bg-blue-400/5">
        <CardContent className="py-3 text-sm text-blue-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>
              Help others by contributing faculty cabin details using your college mail ID.
            </span>
            <a
              href="https://docs.google.com/spreadsheets/u/1/d/1uaYRuUk1_XzHebkjX8gmJ-qbnhDnIK0F/edit?gid=1061184240#gid=1061184240"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium underline"
            >
              Contribute here
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.length > 0 ? (
          subjects.map(subj => (
            <Card
              key={subj.code}
              className="transition-colors hover:border-blue-300/30"
            >
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="w-5 h-5 text-blue-300" />
                  {subj.name}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-2 text-sm text-muted-foreground dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-muted-foreground" />
                  <span className="font-mono font-medium">{subj.code}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-muted-foreground" />
                  <span>
                    {subj.ltp ? `LTP: ${subj.ltp} | ` : ""}Credit: {subj.credit}
                  </span>
                </div>

                {subj.semester && (
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-muted-foreground" />
                    <span>Semester: {subj.semester}</span>
                  </div>
                )}

                {subj.faculty && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{subj.faculty}</span>
                  </div>
                )}

                {subj.classrooms && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{subj.classrooms}</span>
                  </div>
                )}

                {subj.facultyCabins && subj.facultyCabins.length > 0 && (
                  <div className="mt-3 rounded-xl border bg-background/40 p-2 space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground">
                      Faculty Cabin Details
                    </div>
                    {subj.facultyCabins.map((f, i) => (
                      <div key={i} className="text-xs">
                        <div className="font-medium text-foreground">
                          {f.name}
                        </div>
                        <div className="text-muted-foreground">
                          {f.location}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2">
                  <Badge variant="secondary" className="text-xs px-2 py-0.5">
                    {subj.code} - {subj.credit} Credits
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full border-gray-200 dark:border-gray-700">
            <CardContent className="text-center text-muted-foreground py-6">
              No subjects available.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Subjects;