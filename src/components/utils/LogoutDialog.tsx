import { LogOut, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface LogoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  username: string;
  count: number;
  onLogout: () => void;
  onLogoutAll: () => void;
}

export function LogoutDialog({ open, onOpenChange, username, count, onLogout, onLogoutAll }: LogoutDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle>Log out of SRMAPI?</DialogTitle>
          <DialogDescription>
            Log out of {username} or remove all saved accounts from this browser. Your university records stay unchanged.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <DialogClose asChild>
            <Button onClick={onLogout}><LogOut className="size-4" />Logout</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="outline" className="portal-danger border-destructive/30 bg-destructive/5 hover:bg-destructive/10 hover:text-red-200" onClick={onLogoutAll}>
              <Users className="size-4" />Logout All ({count})
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
