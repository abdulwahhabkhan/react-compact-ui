import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Shadow on the right edge of a frozen cell once the table is scrolled sideways. */
export const frozenShadow =
    '[[data-scrolled]_&]:shadow-[6px_0_8px_-6px_rgb(0_0_0/0.25)] dark:[[data-scrolled]_&]:shadow-[6px_0_8px_-6px_rgb(0_0_0/0.9)]';

/**
 * Wraps a listing table. While the table fits, it does not scroll, so its
 * header row can stick to the page; once it is wider than the card it
 * scrolls sideways and flags `data-scrolled` / `data-more` for the frozen
 * column shadows.
 */
export function TableScroll({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [scroll, setScroll] = useState({
        overflows: false,
        scrolled: false,
        more: false,
    });

    const measure = useCallback(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const contentWidth = Math.max(
            element.scrollWidth,
            (element.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0,
        );
        const max = contentWidth - element.clientWidth;
        const next = {
            overflows: max > 1,
            scrolled: element.scrollLeft > 0,
            more: element.scrollLeft < max - 1,
        };

        setScroll((current) =>
            current.overflows === next.overflows &&
            current.scrolled === next.scrolled &&
            current.more === next.more
                ? current
                : next,
        );
    }, []);

    useLayoutEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const observer = new ResizeObserver(measure);
        observer.observe(element);
        element.addEventListener('scroll', measure, { passive: true });

        return () => {
            observer.disconnect();
            element.removeEventListener('scroll', measure);
        };
    }, [measure]);

    // Rows change without the wrapper resizing, so re-check after each render.
    useLayoutEffect(measure);

    return (
        <div
            ref={ref}
            data-slot="table-scroll"
            data-scrolled={scroll.scrolled || undefined}
            data-more={(scroll.overflows && scroll.more) || undefined}
            className={cn(
                scroll.overflows ? 'overflow-x-auto' : 'overflow-x-clip',
                className,
            )}
            // A sideways-scrolling wrapper becomes the header row's sticky
            // container, so the page offset no longer applies inside it.
            style={
                scroll.overflows
                    ? ({ '--page-sticky-top': '0px' } as React.CSSProperties)
                    : undefined
            }
        >
            {children}
        </div>
    );
}
