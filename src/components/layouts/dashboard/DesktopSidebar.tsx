"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, useSidebar } from "@/components/ui/sidebar";
import { ChevronDown, LogOut } from "lucide-react";
import { MenuItem } from "./types";
import { HoverMenu } from "./HoverMenu";

interface DesktopSidebarProps {
  menuItems: MenuItem[];
  isMobile: boolean;
  isActive: (path: string) => boolean;
  isSubPathActive: (path: string) => boolean;
  onOpenMobileSubMenu: (item: MenuItem) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  menuItems,
  isMobile,
  isActive,
  isSubPathActive,
  onOpenMobileSubMenu,
}) => {
  const router = useRouter();
  const { requestLogout } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("expandedMenus");
      return stored ? JSON.parse(stored) : {};
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem("expandedMenus", JSON.stringify(expandedMenus));
    } catch (error) {}
  }, [expandedMenus]);

  useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  const clearHoverTimeout = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const setDelayedHoverTimeout = (callback: () => void, delay: number = 150) => {
    const timeout = setTimeout(callback, delay);
    setHoverTimeout(timeout);
  };

  const toggleSubMenu = (key: string) => {
    if (!isCollapsed) {
      setExpandedMenus((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    }
  };

  const handleMouseEnter = (item: MenuItem, e: React.MouseEvent) => {
    if (isCollapsed) {
      clearHoverTimeout();
      setHoveredItem(item.path);
      setMousePosition({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseLeave = () => {
    if (isCollapsed) {
      setDelayedHoverTimeout(() => {
        setHoveredItem(null);
      });
    }
  };

  const handleMenuClick = (item: MenuItem) => {
    if (item.subItems) {
      if (isCollapsed || isMobile) {
        setHoveredItem(null);
        onOpenMobileSubMenu(item);
      } else {
        toggleSubMenu(item.path);
      }
    } else {
      router.push(item.path);
      setHoveredItem(null);
      clearHoverTimeout();
    }
  };

  const handleHoverSelect = (path: string) => {
    router.push(path);
    setHoveredItem(null);
    clearHoverTimeout();
  };

  if (isMobile) return null;

  return (
    <Sidebar collapsible="icon">
      <Link href="/" className="flex h-[72px] shrink-0 items-center justify-center gap-2.5 text-lg font-semibold tracking-tight text-white group-data-[state=expanded]:justify-start group-data-[state=expanded]:px-5" aria-label="SRMAPI home">
        <Image src="/icons/192x192.png" width={32} height={32} className="rounded-[9px]" alt="" />
        {!isCollapsed && "SRMAPI"}
      </Link>
      <SidebarContent>
        <SidebarGroup className={isCollapsed ? "px-1" : "px-3"}>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {menuItems.map(item => (
                <SidebarMenuItem key={item.path}>
                  {item.group && !isCollapsed && (
                    <SidebarGroupLabel className="mt-1 h-6 px-3 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                      {item.group}
                    </SidebarGroupLabel>
                  )}
                  <SidebarMenuButton
                    aria-label={item.title}
                    aria-expanded={item.subItems ? !!expandedMenus[item.path] : undefined}
                    onMouseEnter={e => handleMouseEnter(item, e)}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => handleMenuClick(item)}
                    hasSubItems={!!item.subItems}
                    isActive={isSubPathActive(item.path) || item.subItems?.some(sub => isActive(sub.path))}
                    className="h-9 gap-3 px-3 transition-colors group-data-[collapsible=icon]:mx-auto [&>svg]:size-[18px]"
                  >
                    <item.icon />
                    {!isCollapsed && (
                      <>
                        <span>{item.title}</span>
                        {item.subItems && <ChevronDown className={`ml-auto !size-4 transition-transform ${expandedMenus[item.path] ? "rotate-180" : ""}`} />}
                      </>
                    )}
                  </SidebarMenuButton>
                  {isCollapsed && (
                    <HoverMenu item={item} isVisible={hoveredItem === item.path}
                      mouseY={mousePosition.y} onSelect={handleHoverSelect}
                      onMouseEnter={clearHoverTimeout} onMouseLeave={handleMouseLeave} isActive={isActive} />
                  )}
                  {!isCollapsed && item.subItems && expandedMenus[item.path] && (
                    <SidebarMenuSub className="my-1 ml-5">
                      {item.subItems.map(sub => (
                        <SidebarMenuSubItem key={sub.path}>
                          <SidebarMenuSubButton asChild isActive={isActive(sub.path)} className="h-9 rounded-xl px-3">
                            <Link href={sub.path}>{sub.title}</Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <div className={`shrink-0 border-t border-sidebar-border ${isCollapsed ? "px-1 py-3" : "p-3"}`}>
        {!isCollapsed && (
          <div className="mb-3 flex justify-center gap-5 text-xs text-muted-foreground">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        )}
        <Button variant="ghost" onClick={requestLogout} aria-label="Logout" title="Logout"
          className="w-full border border-destructive/20 bg-destructive/5 px-0 text-destructive hover:bg-destructive/10 hover:text-red-200">
          <LogOut />{!isCollapsed && "Logout"}
        </Button>
      </div>
    </Sidebar>
  );
};
