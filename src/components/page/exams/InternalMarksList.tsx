"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, BookOpen, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProcessedAssessment {
  type: string;
  conducted: string;
  converted: string;
}

export interface ProcessedSubject {
  code: string;
  name: string;
  totalMarksObtained: number;
  totalMaxMarks: number;
  assessments: ProcessedAssessment[];
}

export function InternalMarksList({ subjects }: { subjects: ProcessedSubject[] }) {
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(new Set());

  const toggleSubject = (code: string) => {
    const updated = new Set(expandedSubjects);
    updated.has(code) ? updated.delete(code) : updated.add(code);
    setExpandedSubjects(updated);
  };

  return (
    <div className="space-y-4">
      {subjects.map((subject) => (
        <motion.div
          key={subject.code}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <Card className="hover:shadow-lg transition">
            <CardHeader
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-expanded={expandedSubjects.has(subject.code)}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggleSubject(subject.code);
                }
              }}
              onClick={() => toggleSubject(subject.code)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">{subject.code}</CardTitle>
                    <p className="text-sm text-muted-foreground">{subject.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-primary">
                    {subject.totalMarksObtained}
                    <span className="text-muted-foreground text-sm">/{subject.totalMaxMarks}</span>
                  </span>
                  {expandedSubjects.has(subject.code) ? <ChevronUp /> : <ChevronDown />}
                </div>
              </div>
            </CardHeader>

            {expandedSubjects.has(subject.code) && (
              <CardContent className="border-t space-y-3">
                {subject.assessments.map((a, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="p-4 rounded-lg border bg-muted/30 mt-4"
                  >
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Calendar className="h-3 w-3" />
                      {a.type}
                    </div>
                    <div className="text-xs mt-1">
                      {a.conducted && <div>Conducted: <b>{a.conducted}</b></div>}
                      {a.converted && <div>Converted: <b>{a.converted}</b></div>}
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            )}
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
