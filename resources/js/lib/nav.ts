import { LayoutGrid, Receipt, Users } from 'lucide-react';
import { dashboard, invoices } from '@/routes';
import { index as users } from '@/routes/users';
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
    {
        title: 'Users',
        href: users(),
        icon: Users,
    },
];
