'use client';

import { usePage } from '@inertiajs/react';
import {
    FileText,
    LayoutDashboard,
    MenuSquare,
    Package,
    ShoppingBag,
    Users,
    Wallet,
} from 'lucide-react';
import * as React from 'react';

import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import type { PageProps } from '@/types';

const data = {
    navMain: [
        {
            title: 'Dashboard',
            url: '/',
            icon: LayoutDashboard,
            permission: 'dashboard',
        },
        {
            title: 'Kelola Pesanan',
            url: '#',
            icon: ShoppingBag,
            items: [
                {
                    title: 'Kasir',
                    url: '/kasir',
                    permission: 'kasir',
                },
                {
                    title: 'List Pesanan',
                    url: '/kasir/transaksi',
                    permission: 'list pesanan',
                },
            ],
        },
        {
            title: 'Kelola Menu',
            url: '/menu',
            icon: MenuSquare,
            permission: 'kelola menu',
        },
        {
            title: 'Kelola Stok',
            url: '#',
            icon: Package,
            items: [
                {
                    title: 'Items Stock',
                    url: '/stok-items',
                    permission: 'items stock',
                },
                {
                    title: 'Stock Opname',
                    url: '/stok-opname',
                    permission: 'stock opname',
                },
            ],
        },
        {
            title: 'Kelola Pengeluaran',
            url: '/pengeluaran',
            icon: Wallet,
            permission: 'kelola pengeluaran',
        },
        {
            title: 'Kelola Pengguna',
            url: '',
            icon: Users,
            items: [
                {
                    title: 'Pengguna',
                    url: '/user',
                },
                {
                    title: 'Roles',
                    url: '/roles',
                },
                {
                    title: 'Permission',
                    url: '/permission',
                },
            ],
            permission: 'kelola pengguna',
        },
        {
            title: 'Kelola Laporan',
            url: '#',
            icon: FileText,
            items: [
                {
                    title: 'Laporan Pemasukkan',
                    url: '/laporan-pemasukkan',
                },
                {
                    title: 'Laporan Pengeluaran',
                    url: '/laporan-pengeluaran',
                },
            ],
            permission: 'kelola laporan',
        },
    ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { props: inertia } = usePage<PageProps>();
    const user = inertia.auth?.user ?? null;

    const navUser = {
        id: user?.id ?? 0,
        name: user?.name ?? 'Guest',
        email: user?.email ?? '',
        avatar: user?.avatar ?? '/avatars/default.png',
    };

    const { state } = useSidebar();

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader className="px-3 py-3">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary">
                        <img
                            src="/logo_putih.png"
                            alt="Sibangops"
                            className="h-6 w-6 object-contain"
                        />
                    </div>
                    {state === 'expanded' && (
                        <span className="p-1 text-lg font-black whitespace-nowrap text-foreground">
                            SIBANGOPS
                        </span>
                    )}
                </div>
            </SidebarHeader>
            <SidebarContent>
                <ScrollArea>
                    <NavMain items={data.navMain} />
                    {/* <NavProjects projects={data.projects} /> */}
                </ScrollArea>
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
