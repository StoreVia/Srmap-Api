"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStudentData } from "@/context/StudentContext";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import { toTitleCase } from "@/shared/utils/functions";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { HeaderAppButton } from "./HeaderAppButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  User,
  Check,
  MoreVertical,
  Home,
  RotateCcw,
  Bell,
  LogOut,
} from "lucide-react";

interface DashboardHeaderProps {
  isMobile: boolean;
  currentTitle: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  isMobile,
  currentTitle,
}) => {
  const router = useRouter();
  const { requestLogout, accounts, activeAccountId, switchAccount } = useAuth();
  const { profile, fetchFreshData } = useStudentData();
  const { settings, updateSettings, fetchSyncData } = useLocalStorageContext();
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    setShowTutorial(!settings.sidebarTutorialDone);
  }, [settings.sidebarTutorialDone]);

  const handleSidebarClick = () => {
    updateSettings({ sidebarTutorialDone: true });
    setShowTutorial(false);
  };

  const handleRefresh = () => fetchFreshData();
  const handleAccountSwitch = (accountId: string) => {
    switchAccount(accountId);
  };

  const studentDisplayName = profile?.studentName
    ? toTitleCase(profile.studentName)
    : "";
  const registerNo = profile?.registerNo || "";

  return (
    <header className="relative z-20 h-16 sm:h-[72px] w-full">
      <div className="flex items-center justify-between px-3 sm:px-6 h-full gap-2 sm:gap-4">
        <div className="flex items-center min-w-0 gap-2 sm:gap-3 flex-1">
          {!isMobile && (
            <div className="relative shrink-0">
              <SidebarTrigger
                className="hover:bg-accent hover:text-accent-foreground"
                onClick={handleSidebarClick}
              />
              {showTutorial && <span className="pointer-events-none absolute right-0 top-0 size-2 rounded-full bg-blue-300" />}
            </div>
          )}

          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <h1 className="text-base sm:text-xl font-semibold tracking-tight text-foreground truncate leading-tight">
              {currentTitle}
            </h1>
            {(studentDisplayName || registerNo) && (
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate leading-tight mt-0.5">
                {studentDisplayName}
                {studentDisplayName && registerNo ? " • " : ""}
                {registerNo && (
                  <span className="font-mono font-medium">{registerNo}</span>
                )}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <HeaderAppButton />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-10 rounded-full overflow-hidden p-0 border border-border/40 hover:border-primary/50 transition-colors"
                aria-label="Switch account"
              >
                {profile?.picture ? (
                  <Image
                    src={profile.picture}
                    alt="Profile"
                    width={36}
                    height={36}
                    unoptimized
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-64 overflow-y-auto">
              <DropdownMenuLabel className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                Switch Account
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {(accounts?.length || 0) > 0 ? (
                accounts.map((account) => {
                  const isActiveAccount = account.id === activeAccountId;
                  return (
                    <DropdownMenuItem
                      key={account.id}
                      onClick={() => {
                        if (!isActiveAccount) {
                          handleAccountSwitch(account.id);
                        }
                      }}
                      className="cursor-pointer flex items-center justify-between py-2"
                    >
                      <span className="font-mono text-sm">{account.username}</span>
                      {isActiveAccount && <Check className="h-4 w-4 text-primary" />}
                    </DropdownMenuItem>
                  );
                })
              ) : (
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => router.push("/settings")}
                >
                  No accounts found
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer"
                onClick={() => router.push("/settings")}
              >
                Manage accounts
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-10 hover:bg-accent hover:text-accent-foreground rounded-lg transition-colors"
                aria-label="Open actions menu"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem
                onClick={handleRefresh}
                className="cursor-pointer"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reload
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => fetchSyncData()} className="cursor-pointer">
                <Bell className="mr-2 h-4 w-4" />
                Refresh notifications
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={requestLogout}
                className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-red-200"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};