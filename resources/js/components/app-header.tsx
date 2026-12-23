import { Link } from '@inertiajs/react';
import { ChevronDown, Menu } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { UserAvatar } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { mainNavItems } from '@/lib/nav';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { usePage } from '@inertiajs/react';

export function AppHeader() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <header className="flex h-10 flex-none items-center gap-1 border-b bg-sidebar px-2.5">
            <div className="lg:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-6">
                            <Menu className="size-4" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-52 bg-sidebar">
                        <SheetTitle className="sr-only">
                            Navigation menu
                        </SheetTitle>
                        <SheetHeader>
                            <AppLogoIcon className="size-6 fill-current text-foreground" />
                        </SheetHeader>
                        <nav className="flex flex-col gap-0.5 p-2">
                            {mainNavItems.map((item) => (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className="flex h-7 items-center gap-2 rounded-sm px-2 text-xs hover:bg-sidebar-accent"
                                >
                                    {item.icon && (
                                        <item.icon className="size-4" />
                                    )}
                                    {item.title}
                                </Link>
                            ))}
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>

            <Link
                href={dashboard()}
                prefetch
                className="mr-3 flex items-center gap-2"
            >
                <AppLogo />
            </Link>

            <nav className="hidden items-center gap-0.5 lg:flex">
                {mainNavItems.map((item) => (
                    <Link
                        key={item.title}
                        href={item.href}
                        prefetch
                        className={cn(
                            'inline-flex h-[26px] items-center gap-1.5 rounded-sm border border-transparent px-2 text-xs text-text-secondary hover:bg-sidebar-accent hover:text-foreground',
                            isCurrentUrl(item.href) &&
                                'border-border bg-sidebar-accent text-foreground',
                        )}
                    >
                        {item.icon && <item.icon className="size-3.5" />}
                        {item.title}
                    </Link>
                ))}
            </nav>

            <div className="ml-auto">
                {auth.user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="group inline-flex h-[26px] max-w-56 items-center gap-1.5 rounded-sm border border-transparent py-0.5 pr-1.5 pl-0.5 text-xs text-text-secondary outline-none hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-border data-[state=open]:bg-sidebar-accent data-[state=open]:text-foreground"
                                data-test="header-user-menu-button"
                            >
                                <UserAvatar
                                    user={auth.user}
                                    className="size-5"
                                    fallbackClassName="text-[9px]"
                                />
                                <span className="hidden truncate font-medium sm:inline">
                                    {auth.user.name}
                                </span>
                                <ChevronDown className="size-3 shrink-0 opacity-60 transition-transform group-data-[state=open]:rotate-180" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-60"
                            align="end"
                            sideOffset={6}
                        >
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}
