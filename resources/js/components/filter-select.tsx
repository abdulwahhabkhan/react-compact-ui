import { Fragment } from 'react';
import { ChevronDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export type FilterOption = {
    value: string;
    label: string;
};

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
    icon: Icon,
    separateFirst = false,
    className,
}: {
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
    isActive?: boolean;
    /**
     * Renders the "Filter by …" button style: an icon, the selected value
     * (or "Filter by <label>" when the first option is chosen), and a menu
     * whose first option is separated from the rest.
     */
    icon?: React.ComponentType<{ className?: string }>;
    /** Hide the menu heading and draw a line under the first option. */
    separateFirst?: boolean;
    className?: string;
}) {
    const current = options.find((option) => option.value === value);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'inline-flex h-8 items-stretch overflow-hidden rounded border bg-background text-xs outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-muted',
                    isActive && 'border-primary/60',
                    className,
                )}
            >
                {Icon ? (
                    <span className="flex items-center gap-1.5 px-2.5">
                        <Icon className="size-3.5 text-muted-foreground" />
                        {isActive && current
                            ? current.label
                            : `Filter by ${label}`}
                    </span>
                ) : (
                    <>
                        <span className="flex items-center border-r px-2.5 text-muted-foreground">
                            {label}
                        </span>
                        <span className="flex items-center gap-1.5 pr-2 pl-2.5">
                            {current?.label ?? value}
                            <ChevronDown className="size-3.5 text-muted-foreground" />
                        </span>
                    </>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="start"
                sideOffset={4}
                className="max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[160px] overflow-y-auto rounded-[6px] p-[3px] shadow-lg"
            >
                {!Icon && !separateFirst && (
                    <DropdownMenuLabel className="px-2 py-1 text-[11px] font-normal text-muted-foreground">
                        {label}
                    </DropdownMenuLabel>
                )}
                <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
                    {options.map((option, index) => (
                        <Fragment key={option.value}>
                            {(Icon || separateFirst) && index === 1 && (
                                <DropdownMenuSeparator />
                            )}
                            <DropdownMenuRadioItem
                                value={option.value}
                                className="h-6 gap-2 rounded-[4px] py-0 pr-2 pl-2.5 text-xs text-text-secondary focus:text-foreground data-[state=checked]:font-medium data-[state=checked]:text-foreground [&>span:first-child]:hidden"
                            >
                                {option.label}
                            </DropdownMenuRadioItem>
                        </Fragment>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
