import { useLayoutMode } from '@/hooks/use-layout-mode';
import AppHeaderLayout from '@/layouts/app/app-header-layout';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    const { layoutMode } = useLayoutMode();
    const Template =
        layoutMode === 'header' ? AppHeaderLayout : AppSidebarLayout;

    return <Template breadcrumbs={breadcrumbs}>{children}</Template>;
}
