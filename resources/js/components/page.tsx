import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Page structure rule: every page body, regardless of the top bar or sidebar,
 * is composed of these parts in this order:
 *
 *   <Page>
 *     <PageHeader title="…" actions={…} />
 *     <PageFilters>…</PageFilters>   (listing pages only)
 *     <PageBody>…</PageBody>
 *   </Page>
 */
export function Page({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="page"
            className={cn('flex min-h-0 flex-1 flex-col', className)}
            {...props}
        />
    );
}

export function PageHeader({
    title,
    description,
    actions,
    className,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <header
            data-slot="page-header"
            className={cn(
                'flex h-10 flex-none items-center justify-between gap-3 border-b px-3',
                className,
            )}
        >
            <div className="flex min-w-0 items-baseline gap-2">
                <h1 className="truncate text-[13px] font-medium">{title}</h1>
                {description && (
                    <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex flex-none items-center gap-1">
                    {actions}
                </div>
            )}
        </header>
    );
}

/**
 * Filter row of a listing page. Sits between the header and the body and
 * wraps onto extra lines on narrow screens instead of overflowing.
 */
export function PageFilters({
    className,
    children,
    ...props
}: ComponentProps<'div'>) {
    return (
        <div
            data-slot="page-filters"
            role="group"
            aria-label="Filters"
            className={cn(
                'flex min-h-9 flex-none flex-wrap items-center gap-1 border-b px-2 py-1',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export function PageBody({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="page-body"
            className={cn('min-h-0 flex-1 overflow-auto', className)}
            {...props}
        />
    );
}
