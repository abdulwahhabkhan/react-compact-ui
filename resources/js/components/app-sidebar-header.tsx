import { SidebarTrigger } from '@/components/ui/sidebar';

export function AppSidebarHeader() {
    return (
        <header className="flex h-10 shrink-0 md:hidden items-center gap-2 border-b border-border px-3">
            <SidebarTrigger className="-ml-1 size-6" />
        </header>
    );
}
