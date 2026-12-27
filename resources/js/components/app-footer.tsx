import { usePage } from '@inertiajs/react';

export function AppFooter() {
    const { name } = usePage().props;

    return (
        <footer className="flex flex-none flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-3 py-3 text-[11px] text-muted-foreground">
            <span>
                © {new Date().getFullYear()} {name}. All rights reserved
            </span>
        </footer>
    );
}
