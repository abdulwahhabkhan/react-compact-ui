import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { show, store, update } from '@/routes/users';

export type UserRow = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string | null;
    updated_at: string | null;
};

type LoadState = 'loading' | 'ready' | 'failed';

const labelClass = 'text-[11px] font-normal text-muted-foreground';

/**
 * Add / edit modal. Mount it only while it is open: in edit mode it fetches
 * the user from the server every time it mounts, so the form never shows
 * stale list data.
 */
export function UserModal({
    userId,
    onClose,
}: {
    userId: number | null;
    onClose: () => void;
}) {
    const isEdit = userId !== null;
    const [loadState, setLoadState] = useState<LoadState>(
        isEdit ? 'loading' : 'ready',
    );
    const [reloadCount, setReloadCount] = useState(0);
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const { setData, setDefaults } = form;

    useEffect(() => {
        if (userId === null) {
            return;
        }

        const controller = new AbortController();

        setLoadState('loading');

        fetch(show.url(userId), {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                return response.json() as Promise<{ data: UserRow }>;
            })
            .then(({ data }) => {
                setData((current) => ({
                    ...current,
                    name: data.name,
                    email: data.email,
                }));
                setDefaults({
                    name: data.name,
                    email: data.email,
                    password: '',
                    password_confirmation: '',
                });
                setLoadState('ready');
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    console.error(error);
                    setLoadState('failed');
                }
            });

        return () => controller.abort();
    }, [userId, reloadCount, setData, setDefaults]);

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = { preserveScroll: true, onSuccess: onClose };

        if (isEdit) {
            form.put(update.url(userId), options);
        } else {
            form.post(store.url(), options);
        }
    };

    const disabled = loadState !== 'ready' || form.processing;

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="gap-4 p-5 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-sm">
                        {isEdit ? 'Edit user' : 'Add user'}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        {isEdit
                            ? 'Leave the password empty to keep the current one.'
                            : 'The new user can sign in with this email and password.'}
                    </DialogDescription>
                </DialogHeader>

                {loadState === 'failed' ? (
                    <div className="grid gap-3 py-4 text-center text-xs">
                        <p className="text-muted-foreground">
                            Could not load this user. It may have been deleted.
                        </p>
                        <div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setReloadCount((n) => n + 1)}
                            >
                                Try again
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={submit}
                        className="grid gap-3.5"
                        aria-busy={loadState === 'loading'}
                    >
                        {loadState === 'loading' ? (
                            <UserFormSkeleton />
                        ) : (
                            <>
                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="user-name"
                                        className={labelClass}
                                    >
                                        Name
                                    </Label>
                                    <Input
                                        id="user-name"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        autoComplete="off"
                                        autoFocus
                                        required
                                    />
                                    <InputError message={form.errors.name} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="user-email"
                                        className={labelClass}
                                    >
                                        Email
                                    </Label>
                                    <Input
                                        id="user-email"
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                        autoComplete="off"
                                        required
                                    />
                                    <InputError message={form.errors.email} />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="grid gap-1.5">
                                        <Label
                                            htmlFor="user-password"
                                            className={labelClass}
                                        >
                                            {isEdit
                                                ? 'New password'
                                                : 'Password'}
                                        </Label>
                                        <Input
                                            id="user-password"
                                            type="password"
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData(
                                                    'password',
                                                    event.target.value,
                                                )
                                            }
                                            autoComplete="new-password"
                                            required={!isEdit}
                                        />
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label
                                            htmlFor="user-password-confirmation"
                                            className={labelClass}
                                        >
                                            Confirm
                                        </Label>
                                        <Input
                                            id="user-password-confirmation"
                                            type="password"
                                            value={
                                                form.data.password_confirmation
                                            }
                                            onChange={(event) =>
                                                form.setData(
                                                    'password_confirmation',
                                                    event.target.value,
                                                )
                                            }
                                            autoComplete="new-password"
                                            required={!isEdit}
                                        />
                                    </div>
                                    <InputError
                                        className="col-span-2 -mt-2"
                                        message={form.errors.password}
                                    />
                                </div>
                            </>
                        )}

                        <DialogFooter className="mt-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" size="sm" disabled={disabled}>
                                {form.processing
                                    ? 'Saving…'
                                    : isEdit
                                      ? 'Save changes'
                                      : 'Create user'}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}

function UserFormSkeleton() {
    return (
        <div className="grid gap-3.5" role="status" aria-label="Loading user">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
        </div>
    );
}
