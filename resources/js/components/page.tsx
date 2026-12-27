import { AppFooter } from '@/components/app-footer';
import type { LucideIcon as IconComponent } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import type { ComponentProps, ReactNode, RefObject } from 'react';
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
    const ref = useRef<HTMLDivElement>(null);

    useStickyOffsets(ref);

    return (
        <div
            ref={ref}
            data-slot="page"
            className={cn(
                'flex min-h-0 flex-1 flex-col',
                // A listing page grows with its content and scrolls with the app.
                'has-[>[data-card]]:min-h-auto',
                className,
            )}
            {...props}
        />
    );
}

/**
 * Publishes the heights of the page header and filter row as CSS variables
 * (`--page-header-h`, `--page-sticky-top`) so the sticky filter row and table
 * header of a listing page stack right under them.
 */
function useStickyOffsets(ref: RefObject<HTMLDivElement | null>): void {
    useLayoutEffect(() => {
        const page = ref.current;

        if (!page) {
            return;
        }

        const header = page.querySelector<HTMLElement>(
            ':scope > [data-slot=page-header]',
        );
        const filters = page.querySelector<HTMLElement>(
            ':scope > [data-slot=page-filters]',
        );

        const update = () => {
            const headerHeight = header?.offsetHeight ?? 0;
            const filtersHeight = filters?.offsetHeight ?? 0;

            page.style.setProperty('--page-header-h', `${headerHeight}px`);
            page.style.setProperty(
                '--page-sticky-top',
                `${headerHeight + filtersHeight}px`,
            );
        };

        update();

        const observer = new ResizeObserver(update);
        [header, filters].forEach((element) => {
            if (element) {
                observer.observe(element);
            }
        });

        return () => observer.disconnect();
    }, [ref]);
}

/**
 * Page title bar. Listing pages pass `icon` (the same icon as their menu
 * entry), which switches to the taller borderless listing header whose
 * buttons are h-7; other pages keep the compact bar.
 */
export function PageHeader({
    title,
    icon: Icon,
    description,
    actions,
    className,
}: {
    title: string;
    icon?: IconComponent;
    description?: string;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <header
            data-slot="page-header"
            className={cn(
                'flex flex-none items-center justify-between gap-3',
                Icon
                    ? 'h-14 bg-background px-5 lg:sticky lg:top-0 lg:z-10'
                    : 'h-10 border-b px-3',
                className,
            )}
        >
            <div className="flex min-w-0 items-center gap-2">
                {Icon && <Icon className="size-5 flex-none" aria-hidden />}
                <div className="flex min-w-0 items-baseline gap-2">
                    <h1
                        className={cn(
                            'truncate',
                            Icon
                                ? 'text-[15px] font-semibold'
                                : 'text-[13px] font-medium',
                        )}
                    >
                        {title}
                    </h1>
                    {description && (
                        <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
                            {description}
                        </p>
                    )}
                </div>
            </div>
            {actions && (
                <div
                    className={cn(
                        'flex flex-none items-center gap-1',
                        Icon && '[&_[data-slot=button]]:h-7',
                    )}
                >
                    {actions}
                </div>
            )}
        </header>
    );
}

/**
 * Filter row of a listing page. Sits between the header and the body and
 * wraps onto extra lines on narrow screens instead of overflowing. The
 * `card` variant drops the border and lines up with a `PageBody card`.
 */
export function PageFilters({
    variant = 'bar',
    className,
    children,
    ...props
}: ComponentProps<'div'> & { variant?: 'bar' | 'card' }) {
    return (
        <div
            data-slot="page-filters"
            role="group"
            aria-label="Filters"
            className={cn(
                'flex flex-none flex-wrap items-center gap-1',
                variant === 'card'
                    ? 'bg-background px-5 pb-3 lg:sticky lg:top-(--page-header-h) lg:z-10'
                    : 'min-h-9 border-b px-2 py-1',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}

/**
 * Scrolling page body. Pages that manage their own inner scroll
 * (`overflow-hidden`, e.g. list tables with a pagination bar) get no footer;
 * every other page ends with the app footer, which scrolls with the content.
 * `card` puts a listing's table and pagination bar in a rounded card that
 * is as tall as its rows; the whole page scrolls, not the card.
 */
export function PageBody({
    card = false,
    className,
    children,
    ...props
}: ComponentProps<'div'> & { card?: boolean }) {
    if (card) {
        return (
            <div
                data-slot="page-body"
                data-card=""
                className="flex flex-1 flex-col"
                {...props}
            >
                <div className="flex-1 px-5 pb-5">
                    <div
                        className={cn(
                            'flex flex-col overflow-clip rounded-lg border bg-card [&_tbody_tr:last-child>td]:border-b-0',
                            className,
                        )}
                    >
                        {children}
                    </div>
                </div>
                <AppFooter />
            </div>
        );
    }

    if (className?.includes('overflow-hidden')) {
        return (
            <div
                data-slot="page-body"
                className={cn('min-h-0 flex-1 overflow-auto', className)}
                {...props}
            >
                {children}
            </div>
        );
    }

    return (
        <div
            data-slot="page-body"
            className="flex min-h-0 flex-1 flex-col overflow-auto"
            {...props}
        >
            <div
                className={cn(
                    'flex-1 [html[data-unsaved-bar]_&]:pb-16',
                    className,
                )}
            >
                {children}
            </div>
            <AppFooter />
        </div>
    );
}
