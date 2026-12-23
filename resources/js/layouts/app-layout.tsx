import { useLayoutMode } from '@/hooks/use-layout-mode';
import AppHeaderLayout from '@/layouts/app/app-header-layout';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { layoutMode } = useLayoutMode();
    const Template =
        layoutMode === 'header' ? AppHeaderLayout : AppSidebarLayout;

    return <Template>{children}</Template>;
}
