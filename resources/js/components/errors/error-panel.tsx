import { LayoutGrid, RefreshCw, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Content-shaped skeleton shown behind an error so the page never looks blank. */
export function PageSkeleton({ className }: { className?: string }) {
    return (
        <div
            aria-hidden
            className={cn('flex min-h-0 flex-1 flex-col', className)}
        >
            <div className="flex h-10 flex-none items-center justify-between border-b px-3">
                <div className="h-3.5 w-28 animate-pulse rounded bg-primary/10" />
                <div className="h-6 w-24 animate-pulse rounded bg-primary/10" />
            </div>
            <div className="flex h-9 flex-none items-center border-b px-2">
                <div className="h-6 w-56 animate-pulse rounded bg-primary/10" />
            </div>
            <div className="flex-1 space-y-px overflow-hidden">
                {Array.from({ length: 10 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex h-9 items-center gap-4 border-b px-3"
                    >
                        <div className="h-3 w-1/4 animate-pulse rounded bg-primary/10" />
                        <div className="h-3 w-1/3 animate-pulse rounded bg-primary/10" />
                        <div className="ml-auto h-3 w-12 animate-pulse rounded bg-primary/10" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export type ErrorPanelProps = {
    icon: ReactNode;
    code?: string | number;
    title: string;
    message: string;
    details?: string;
    onRetry?: () => void;
};

/** Error card, centred over a skeleton. Used by the render-error boundary and the HTTP error pages. */
export function ErrorPanel({
    icon,
    code,
    title,
    message,
    details,
    onRetry,
}: ErrorPanelProps) {
    return (
        <div className="relative flex min-h-0 flex-1 flex-col" role="alert">
            <PageSkeleton className="opacity-60" />
            <div className="absolute inset-0 flex items-center justify-center bg-background/70 p-4 backdrop-blur-[2px]">
                <div className="w-full max-w-md rounded-lg border bg-card p-6 text-center shadow-lg">
                    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                        {icon}
                    </div>
                    {code !== undefined && (
                        <p className="mb-1 font-mono text-xs tracking-widest text-muted-foreground">
                            ERROR {code}
                        </p>
                    )}
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        {message}
                    </p>

                    {details && (
                        <pre className="mt-4 max-h-40 overflow-auto rounded-md border bg-muted p-3 text-left font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-muted-foreground">
                            {details}
                        </pre>
                    )}

                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                        {onRetry && (
                            <Button size="sm" onClick={onRetry}>
                                <RotateCcw className="size-3.5" />
                                Try again
                            </Button>
                        )}
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.location.reload()}
                        >
                            <RefreshCw className="size-3.5" />
                            Reload page
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                            <a href="/">
                                <LayoutGrid className="size-3.5" />
                                Home
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
