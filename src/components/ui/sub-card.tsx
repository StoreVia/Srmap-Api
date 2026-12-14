import * as React from "react";
import { cn } from "@/shared/utils/functions";
import { Card } from "@/components/ui/card";

interface SubCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Draws attention to the card, e.g. the student's own result. */
  highlight?: boolean;
}

/** A card nested inside a dialog or another card, styled like the attendance history entries. */
export const SubCard = React.forwardRef<HTMLDivElement, SubCardProps>(({ highlight, className, ...props }, ref) => (
  <Card
    ref={ref}
    className={cn("rounded-2xl p-4 sm:p-5", highlight && "border-primary/50 bg-primary/5", className)}
    {...props}
  />
));
SubCard.displayName = "SubCard";

interface StatCardProps extends Omit<SubCardProps, "children"> {
  label: React.ReactNode;
  value: React.ReactNode;
}

/** A SubCard showing one labelled number. */
export function StatCard({ label, value, className, ...props }: StatCardProps) {
  return (
    <SubCard className={cn("p-4", className)} {...props}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold tabular-nums">{value}</p>
    </SubCard>
  );
}
