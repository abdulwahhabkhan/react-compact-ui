import type { LucideIcon } from 'lucide-react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const options: {
    value: Appearance;
    icon: LucideIcon;
    label: string;
    preview: string;
}[] = [
    { value: 'light', icon: Sun, label: 'Light', preview: 'bg-white' },
    { value: 'dark', icon: Moon, label: 'Dark', preview: 'bg-neutral-900' },
    {
        value: 'system',
        icon: Monitor,
        label: 'System',
        preview: 'bg-gradient-to-r from-white from-50% to-neutral-900 to-50%',
    },
];

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <div
            role="radiogroup"
            aria-label="Theme"
            className={cn('grid gap-3 sm:grid-cols-3', className)}
            {...props}
        >
            {options.map(({ value, icon: Icon, label, preview }) => {
                const active = appearance === value;

                return (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            'group rounded-lg border p-1.5 text-left outline-none transition-all focus-visible:ring-[3px] focus-visible:ring-ring/50',
                            active
                                ? 'border-primary ring-1 ring-primary'
                                : 'hover:border-foreground/30 hover:bg-muted/50',
                        )}
                    >
                        <div
                            className={cn(
                                'relative h-16 overflow-hidden rounded-md border',
                                preview,
                            )}
                        >
                            <div className="absolute inset-x-2 top-2 h-1.5 w-1/3 rounded-full bg-neutral-400/40" />
                            <div className="absolute inset-x-2 top-5 h-1.5 w-2/3 rounded-full bg-neutral-400/25" />
                            <div className="absolute inset-x-2 top-8 h-1.5 w-1/2 rounded-full bg-neutral-400/25" />
                        </div>
                        <div className="flex items-center gap-2 px-1 pt-2 pb-0.5 text-xs">
                            <Icon className="size-3.5 text-muted-foreground transition-transform group-hover:scale-110" />
                            <span className="font-medium">{label}</span>
                            {active && (
                                <Check className="ml-auto size-3.5 text-primary" />
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
