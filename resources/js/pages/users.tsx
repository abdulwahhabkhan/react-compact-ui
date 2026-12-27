import { Head, router, usePage } from '@inertiajs/react';
import {
    Pencil,
    Plus,
    Search,
    Trash2,
    Users as UsersIcon,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PaginationBar } from '@/components/pagination-bar';
import { Page, PageBody, PageFilters, PageHeader } from '@/components/page';
import { TableScroll } from '@/components/table-scroll';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserModal } from '@/components/users/user-modal';
import type { UserRow } from '@/components/users/user-modal';
import { inertiaPromise, useConfirm } from '@/hooks/use-confirm';
import { cn } from '@/lib/utils';
import { destroy, index } from '@/routes/users';

type Paginated<T> = {
    data: T[];
    current_page: number;
    per_page: number;
    total: number;
};

const SEARCH_DELAY_MS = 300;
const headCell =
    'sticky top-0 h-8 border-b bg-card px-3.5 text-left font-normal text-muted-foreground lg:top-[var(--page-sticky-top,0px)]';

const formatDate = (iso: string | null): string =>
    iso
        ? new Date(iso).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          })
        : '—';

/** `null` is closed, `'new'` is the add form, a number edits that user. */
type ModalState = null | 'new' | number;

export default function Users({
    users,
    filters,
}: {
    users: Paginated<UserRow>;
    filters: { search: string };
}) {
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;
    const confirm = useConfirm();
    const [modal, setModal] = useState<ModalState>(null);
    const [search, setSearch] = useState(filters.search);
    const lastSearch = useRef(filters.search);

    useEffect(() => {
        if (search.trim() === lastSearch.current) {
            return;
        }

        const timeout = window.setTimeout(() => {
            lastSearch.current = search.trim();
            router.get(
                index.url({
                    query: search.trim() ? { search: search.trim() } : {},
                }),
                {},
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, SEARCH_DELAY_MS);

        return () => window.clearTimeout(timeout);
    }, [search]);

    const goToPage = (page: number) =>
        router.get(
            index.url({
                query: {
                    ...(filters.search ? { search: filters.search } : {}),
                    ...(page > 1 ? { page } : {}),
                },
            }),
            {},
            { preserveState: true, preserveScroll: true },
        );

    const askDelete = (user: UserRow) =>
        confirm({
            title: 'Delete user?',
            description: (
                <>
                    <strong>{user.name}</strong> will be removed permanently.
                </>
            ),
            confirmLabel: 'Delete',
            confirmVariant: 'destructive',
            onConfirm: () =>
                inertiaPromise((resolve, reject) =>
                    router.delete(destroy.url(user.id), {
                        preserveScroll: true,
                        onSuccess: () => resolve(),
                        onError: reject,
                    }),
                ),
        });

    return (
        <>
            <Head title="Users" />
            <Page>
                <PageHeader
                    title="Users"
                    icon={UsersIcon}
                    actions={
                        <Button size="sm" onClick={() => setModal('new')}>
                            <Plus className="size-3.5" />
                            Add user
                        </Button>
                    }
                />
                <PageFilters variant="card">
                    <div className="relative w-64 max-w-full">
                        <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name or email"
                            aria-label="Search users"
                            className="pr-7 pl-7"
                        />
                        {search && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearch('')}
                                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>
                </PageFilters>
                <PageBody card>
                    <TableScroll>
                        <table className="animate-table w-full min-w-[640px] border-separate border-spacing-0 text-[13px]">
                            <thead>
                                <tr>
                                    <th className={cn(headCell, 'z-[2]')}>
                                        Name
                                    </th>
                                    <th className={cn(headCell, 'z-[2]')}>
                                        Email
                                    </th>
                                    <th className={cn(headCell, 'z-[2]')}>
                                        Verified
                                    </th>
                                    <th className={cn(headCell, 'z-[2]')}>
                                        Joined
                                    </th>
                                    <th className={cn(headCell, 'z-[2] w-24')}>
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="p-16 text-center text-muted-foreground"
                                        >
                                            No users found.
                                        </td>
                                    </tr>
                                )}
                                {users.data.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-muted [&>td]:border-b"
                                    >
                                        <td className="h-9 px-3.5 font-medium whitespace-nowrap">
                                            {user.name}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap">
                                            {user.email}
                                        </td>
                                        <td className="h-9 px-3.5">
                                            <span
                                                className={cn(
                                                    'inline-flex h-[18px] items-center gap-1.5 rounded-sm px-1.5 text-[11px] before:size-[5px] before:rounded-full before:bg-current',
                                                    user.email_verified_at
                                                        ? 'bg-success-bg text-success'
                                                        : 'bg-warning-bg text-warning',
                                                )}
                                            >
                                                {user.email_verified_at
                                                    ? 'Verified'
                                                    : 'Unverified'}
                                            </span>
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap text-muted-foreground">
                                            {formatDate(user.created_at)}
                                        </td>
                                        <td className="h-9 px-2 text-right whitespace-nowrap">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-7"
                                                aria-label={`Edit ${user.name}`}
                                                onClick={() =>
                                                    setModal(user.id)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="size-7"
                                                aria-label={`Delete ${user.name}`}
                                                disabled={
                                                    user.id === auth.user.id
                                                }
                                                onClick={() => askDelete(user)}
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </TableScroll>
                    <PaginationBar
                        page={users.current_page}
                        perPage={users.per_page}
                        total={users.total}
                        onPage={goToPage}
                        noun="users"
                    />
                </PageBody>
            </Page>

            {modal !== null && (
                <UserModal
                    key={modal}
                    userId={modal === 'new' ? null : modal}
                    onClose={() => setModal(null)}
                />
            )}
        </>
    );
}
