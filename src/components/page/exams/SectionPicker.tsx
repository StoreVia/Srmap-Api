import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MAX_COMPARISON_SECTIONS, type InternalsSectionOption } from "@/types/internals";

interface SectionPickerProps {
  options: InternalsSectionOption[];
  selected: string[];
  onChange: (sections: string[]) => void;
  onCompare: () => void;
  disabled: boolean;
}

export function SectionPicker({ options, selected, onChange, onCompare, disabled }: SectionPickerProps) {
  const atLimit = selected.length >= MAX_COMPARISON_SECTIONS;
  const toggle = (section: string) =>
    onChange(selected.includes(section) ? selected.filter((item) => item !== section) : [...selected, section]);

  return (
    <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">Choose sections</p>
          <p className="text-xs text-muted-foreground">
            Select up to {MAX_COMPARISON_SECTIONS} sections in your program. Results are combined.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-background px-2.5 py-1 text-xs font-medium">
          {selected.length}/{MAX_COMPARISON_SECTIONS}
        </span>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Selected sections">
          {selected.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() => toggle(section)}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium"
              aria-label={`Remove section ${section}`}
            >
              Section {section}
              <X className="h-3.5 w-3.5" />
            </button>
          ))}
        </div>
      )}

      <div className="max-h-56 space-y-1 overflow-y-auto overscroll-contain rounded-md border bg-background p-1">
        {options.map((option) => {
          const checked = selected.includes(option.section);
          return (
            <label
              key={option.section}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 ${
                checked ? "bg-primary/5" : "hover:bg-muted/60"
              }`}
            >
              <Checkbox
                checked={checked}
                disabled={!checked && atLimit}
                onCheckedChange={() => toggle(option.section)}
              />
              <span className="min-w-0 flex-1 text-sm font-medium">Section {option.section}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{option.studentCount} tracked</span>
            </label>
          );
        })}
      </div>

      <Button className="w-full" onClick={onCompare} disabled={disabled || selected.length === 0}>
        {selected.length === 0
          ? "Select sections to compare"
          : `Compare ${selected.length} section${selected.length === 1 ? "" : "s"}`}
      </Button>
    </div>
  );
}
