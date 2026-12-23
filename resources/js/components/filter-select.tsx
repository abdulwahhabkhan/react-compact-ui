import { ChevronDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export type FilterOption = { value: string; label: string };

/**
 * A labelled filter chip: the muted label names the filter and the value shows
 * its current state, so active filters are readable at a glance.
 */
export function FilterSelect({
    label,
    value,
    options,
    onChange,
    isActive = false,
    className,
}: {
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
    isActive?: boolean;
    className?: string;
}) {
    const current = options.find((option) => option.value === value);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'inline-flex h-6 items-stretch overflow-hidden rounded-full border bg-background text-xs outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-muted',
                    isActive && 'border-primary/60',
                    className,
                )}
            >
                <span className="flex items-center border-r px-2.5 text-muted-foreground">
                    {label}
                </span>
                <span className="flex items-center gap-1.5 pr-2 pl-2.5">
                    {current?.label ?? value}
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                className="max-h-80 min-w-40 overflow-auto"
            >
                <DropdownMenuLabel className="text-[11px] font-normal text-muted-foreground">
                    {label}
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
                    {options.map((option) => (
                        <DropdownMenuRadioItem
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
