import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Turnstile } from "@/components/utils/Turnstile";

interface CachedDataPromptProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm: (turnstileToken?: string) => void;
  onCancel: () => void;
  cancelText?: string;
  description?: string;
  requireTurnstile?: boolean;
}

export function CachedDataPrompt({ 
  open, 
  onOpenChange, 
  onConfirm, 
  onCancel, 
  cancelText = "Cancel", 
  description = "The college portal is currently down. Would you like to load your last updated data?",
  requireTurnstile = false
}: CachedDataPromptProps) {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setTurnstileToken(null);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Server Unreachable</DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>
        {requireTurnstile && open && (
          <div className="flex justify-center my-3">
            <Turnstile onTokenChange={setTurnstileToken} />
          </div>
        )}
        <DialogFooter className="flex gap-2 justify-end sm:justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
          >
            {cancelText}
          </Button>
          <Button 
            onClick={() => onConfirm(turnstileToken || undefined)}
            disabled={requireTurnstile && !turnstileToken}
          >
            Use Cached Data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
