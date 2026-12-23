import { LayoutGrid, Receipt } from 'lucide-react';
import { dashboard, invoices } from '@/routes';
import type { NavItem } from '@/types';

export const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Invoices',
        href: invoices(),
        icon: Receipt,
    },
];
