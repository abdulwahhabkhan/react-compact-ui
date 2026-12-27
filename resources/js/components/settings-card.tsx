import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export default function SettingsCard({
    icon: Icon,
    title,
    description,
    footer,
    children,
    className,
    tone = 'default',
}: {
    icon?: LucideIcon;
    title: string;
    description?: string;
    footer?: ReactNode;
    children: ReactNode;
    className?: string;
    tone?: 'default' | 'danger';
}) {
    return (
        <section
            className={cn(
                'overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-sm',
                tone === 'danger' && 'border-danger/30',
                className,
            )}
        >
            <div className="flex items-start gap-3.5 p-5">
                {Icon && (
                    <div
                        className={cn(
                            'flex size-9 flex-none items-center justify-center rounded-lg',
                            tone === 'danger'
                                ? 'bg-danger-bg text-danger'
                                : 'bg-muted text-muted-foreground',
                        )}
                    >
                        <Icon className="size-4" />
                    </div>
                )}
                <div className="min-w-0 flex-1 space-y-4">
                    <header>
                        <h2 className="text-sm font-medium">{title}</h2>
                        {description && (
                            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </header>
                    {children}
                </div>
            </div>
            {footer && (
                <div className="flex items-center justify-end gap-3 border-t bg-muted/40 px-5 py-3">
                    {footer}
                </div>
            )}
        </section>
    );
}
