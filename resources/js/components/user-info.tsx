import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { cn } from '@/lib/utils';
import type { User } from '@/types';

export function UserAvatar({
    user,
    className,
    fallbackClassName,
}: {
    user: Pick<User, 'name' | 'avatar'>;
    className?: string;
    fallbackClassName?: string;
}) {
    const getInitials = useInitials();

    return (
        <Avatar
            className={cn(
                'size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-border',
                className,
            )}
        >
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback
                className={cn(
                    'rounded-full bg-sidebar-accent text-xs font-semibold text-foreground',
                    fallbackClassName,
                )}
            >
                {getInitials(user.name)}
            </AvatarFallback>
        </Avatar>
    );
}

export function UserInfo({
    user,
    showEmail = false,
    avatarClassName,
}: {
    user: User;
    showEmail?: boolean;
    avatarClassName?: string;
}) {
    return (
        <>
            <UserAvatar user={user} className={avatarClassName} />
            <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium text-foreground">
                    {user.name}
                </span>
                {showEmail && (
                    <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                    </span>
                )}
            </div>
        </>
    );
}
