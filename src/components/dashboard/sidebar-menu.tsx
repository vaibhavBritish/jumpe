'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Search, Grid, TrendingUp } from 'lucide-react';

export function DashboardSidebarMenu() {
    const pathname = usePathname();
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard'}>
                    <Link href="/dashboard">
                        <Search />
                        <span>Rank Checker</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard/heatmap'}>
                    <Link href="/dashboard/heatmap">
                        <Grid />
                        <span>Heatmap</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard/tracker'}>
                    <Link href="/dashboard/tracker">
                        <TrendingUp />
                        <span>Keyword Tracker</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
