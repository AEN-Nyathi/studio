"use client";

import Link from 'next/link';
import {
  BookCopy,
  LayoutDashboard,
  LucideIcon,
  PlusSquare,
  Building2,
} from 'lucide-react';
import { usePathname } from 'next/navigation';

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/bookings', icon: BookCopy, label: 'Bookings' },
  { href: '/request', icon: PlusSquare, label: 'New Request' },
];

function AppSidebarNavItem({
  item,
}: {
  item: { href: string; icon: LucideIcon; label: string };
}) {
  const pathname = usePathname();
  const isActive = pathname === item.href;

  return (
    <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={isActive} tooltip={item.label} className="justify-start">
          <Link href={item.href}>
            <item.icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const { isMobile } = useSidebar();
  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" asChild>
              <Link href="/">
                <Building2 className="h-6 w-6 text-primary" />
              </Link>
            </Button>
            <div className={cn("flex flex-col", "group-data-[collapsed=icon]:hidden", "group-data-[collapsed=offcanvas]:hidden")}>
              <h2 className="text-lg font-semibold tracking-tight">
                Booking Admin
              </h2>
            </div>
          </div>
          {isMobile && <SidebarTrigger />}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <AppSidebarNavItem key={item.href} item={item} />
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 flex">
        <div className={cn(
            "flex-1",
            "group-data-[collapsed=icon]:hidden",
            "group-data-[collapsed=offcanvas]:hidden"
        )}>
        </div>
        {!isMobile && <SidebarTrigger />}
      </SidebarFooter>
    </Sidebar>
  );
}
