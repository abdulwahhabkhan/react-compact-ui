import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type Item = number | 'gap';

/** Laravel-style window: first 2, last 2, and 2 either side of current. */
function windowItems(current: number, last: number): Item[] {
    const keep = new Set<number>();

    for (let p = 1; p <= Math.min(2, last); p++) keep.add(p);
    for (let p = Math.max(1, last - 1); p <= last; p++) keep.add(p);
    for (
        let p = Math.max(1, current - 2);
        p <= Math.min(last, current + 2);
        p++
    )
        keep.add(p);

    const items: Item[] = [];
    let prev = 0;

    for (const p of [...keep].sort((a, b) => a - b)) {
        if (p - prev > 1) items.push('gap');
        items.push(p);
        prev = p;
    }

    return items;
}

/** 1-based `page`; "Showing x to y of z results" on the left, page links on the right. */
export function PaginationBar({
    page,
    perPage,
    total,
    onPage,
    noun = 'results',
}: {
    page: number;
    perPage: number;
    total: number;
    onPage: (page: number) => void;
    noun?: string;
}) {
    const last = Math.max(1, Math.ceil(total / perPage));
    const from = total ? (page - 1) * perPage + 1 : 0;
    const to = Math.min(total, page * perPage);
    const nf = new Intl.NumberFormat();

    return (
        <div className="pager-in flex h-11 flex-none items-center gap-3 border-t px-3.5 text-xs text-muted-foreground">
            <span aria-live="polite">
                Showing{' '}
                <span
                    key={`from-${from}-${to}`}
                    className="pager-number inline-block font-medium text-foreground"
                >
                    {nf.format(from)}
                </span>{' '}
                to{' '}
                <span
                    key={`to-${to}-${from}`}
                    className="pager-number inline-block font-medium text-foreground"
                >
                    {nf.format(to)}
                </span>{' '}
                of{' '}
                <span className="font-medium text-foreground">
                    {nf.format(total)}
                </span>{' '}
                {noun}
            </span>
            <span className="flex-1" />
            {last > 1 && <PageLinks page={page} last={last} onPage={onPage} />}
        </div>
    );
}

const stepButton =
    'inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-text-secondary transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40';

/**
 * Previous / numbered / next links. A highlight slides to the current page
 * instead of jumping, so a page change reads as movement along the bar.
 */
function PageLinks({
    page,
    last,
    onPage,
}: {
    page: number;
    last: number;
    onPage: (page: number) => void;
}) {
    const listRef = useRef<HTMLDivElement>(null);
    const [highlight, setHighlight] = useState<{
        left: number;
        width: number;
        animate: boolean;
    } | null>(null);
    const items = windowItems(page, last);

    useLayoutEffect(() => {
        const current = listRef.current?.querySelector<HTMLElement>(
            '[aria-current="page"]',
        );

        if (!current) {
            return;
        }

        setHighlight((previous) => ({
            left: current.offsetLeft,
            width: current.offsetWidth,
            animate: previous !== null,
        }));
    }, [page, last]);

    return (
        <nav aria-label="Pagination" className="flex items-center gap-1">
            <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => onPage(page - 1)}
                className={stepButton}
            >
                <ChevronRight className="size-3.5 rotate-180" />
                <span className="hidden sm:inline">Previous</span>
            </button>
            <div ref={listRef} className="relative flex items-center gap-0.5">
                {highlight && (
                    <span
                        aria-hidden
                        className={cn(
                            'absolute inset-y-0 left-0 rounded-md border bg-muted shadow-xs',
                            highlight.animate &&
                                'transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                        )}
                        style={{
                            width: highlight.width,
                            transform: `translateX(${highlight.left}px)`,
                        }}
                    />
                )}
                {items.map((item, index) =>
                    item === 'gap' ? (
                        <span
                            key={`gap-${index}`}
                            className="inline-flex h-7 w-5 items-center justify-center text-muted-foreground"
                        >
                            …
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            aria-current={item === page ? 'page' : undefined}
                            onClick={() => onPage(item)}
                            className={cn(
                                'relative inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs transition-colors',
                                item === page
                                    ? 'font-medium text-foreground'
                                    : 'text-text-secondary hover:bg-muted/60 hover:text-foreground',
                            )}
                        >
                            {nfPage.format(item)}
                        </button>
                    ),
                )}
            </div>
            <button
                type="button"
                aria-label="Next page"
                disabled={page >= last}
                onClick={() => onPage(page + 1)}
                className={stepButton}
            >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="size-3.5" />
            </button>
        </nav>
    );
}

const nfPage = new Intl.NumberFormat();
