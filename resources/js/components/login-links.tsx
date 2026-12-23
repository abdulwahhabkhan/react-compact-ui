import { router, usePage } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { UserAvatar } from '@/components/user-info';

/**
 * One-click login per user, powered by spatie/laravel-login-link.
 * The server only shares users in the local environment, so this renders
 * nothing anywhere else.
 */
export default function LoginLinks() {
    const { loginLinkUsers } = usePage().props;

    if (loginLinkUsers.length === 0) {
        return null;
    }

    return (
        <div className="mt-5 border-t pt-4" data-test="login-links">
            <p className="mb-2 text-center text-[11px] text-muted-foreground">
                Local only: log in as
            </p>
            <ul className="grid gap-1">
                {loginLinkUsers.map((user) => (
                    <li key={user.id}>
                        <button
                            type="button"
                            onClick={() =>
                                router.post('/laravel-login-link-login', {
                                    key: user.id,
                                    redirect_url: dashboard().url,
                                })
                            }
                            className="flex w-full items-center gap-2.5 rounded-sm border px-2 py-1.5 text-left hover:bg-muted"
                        >
                            <UserAvatar user={user} className="size-7" />
                            <span className="grid min-w-0 text-xs leading-tight">
                                <span className="truncate font-medium">
                                    {user.name}
                                </span>
                                <span className="truncate text-muted-foreground">
                                    {user.email}
                                </span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
