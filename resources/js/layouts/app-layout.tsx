import { usePage } from '@inertiajs/react';
import { ErrorBoundary } from '@/components/errors/error-boundary';
import { useLayoutMode } from '@/hooks/use-layout-mode';
import AppHeaderLayout from '@/layouts/app/app-header-layout';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { url } = usePage();
    const { layoutMode } = useLayoutMode();
    const Template =
        layoutMode === 'header' ? AppHeaderLayout : AppSidebarLayout;

    return (
        <Template>
            <ErrorBoundary resetKey={url}>{children}</ErrorBoundary>
        </Template>
    );
}
