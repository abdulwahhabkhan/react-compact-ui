import { Link } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import AppLogoIcon from '@/components/app-logo-icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import { mainNavItems } from '@/lib/nav';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { usePage } from '@inertiajs/react';

export function AppHeader() {
    const { auth } = usePage().props;
    const getInitials = useInitials();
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
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="size-7 rounded-full p-0.5"
                        >
                            <Avatar className="size-6 overflow-hidden rounded-full">
                                <AvatarImage
                                    src={auth.user?.avatar}
                                    alt={auth.user?.name}
                                />
                                <AvatarFallback className="rounded-lg bg-neutral-200 text-[10px] text-black dark:bg-neutral-700 dark:text-white">
                                    {getInitials(auth.user?.name ?? '')}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end">
                        {auth.user && <UserMenuContent user={auth.user} />}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
