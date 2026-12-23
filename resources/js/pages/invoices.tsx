import { Head } from '@inertiajs/react';
import {
    ArrowUp,
    Bell,
    Building2,
    CheckCircle2,
    Download,
    ListFilter,
    Plus,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import {
    CUSTOMERS,
    daysLate,
    formatDate,
    generateInvoices,
    METHODS,
    STATUS_ORDER,
    TODAY,
} from '@/components/invoices/data';
import type { Invoice, InvoiceStatus } from '@/components/invoices/data';
import { Page, PageBody, PageFilters, PageHeader } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type SortKey =
    | 'id'
    | 'customer'
    | 'status'
    | 'amount'
    | 'issued'
    | 'due'
    | 'contract'
    | 'paid'
    | 'method';

const COLUMNS: { key: SortKey; label: string }[] = [
    { key: 'id', label: 'Invoice' },
    { key: 'customer', label: 'Customer' },
    { key: 'status', label: 'Status' },
    { key: 'amount', label: 'Amount' },
    { key: 'issued', label: 'Issued' },
    { key: 'due', label: 'Due' },
    { key: 'contract', label: 'Contract' },
    { key: 'paid', label: 'Paid' },
    { key: 'method', label: 'Method' },
];

const STATUS_FILTERS: { value: 'all' | InvoiceStatus; label: string }[] = [
    { value: 'all', label: 'All statuses' },
    { value: 'draft', label: 'Drafts' },
    { value: 'sent', label: 'Sent' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'paid', label: 'Paid' },
    { value: 'upcoming', label: 'Upcoming' },
];

const STATUS_STYLES: Record<InvoiceStatus, string> = {
    overdue: 'bg-danger-bg text-danger',
    paid: 'bg-success-bg text-success',
    sent: 'bg-info-bg text-info',
    upcoming: 'bg-warning-bg text-warning',
    draft: 'bg-muted text-text-secondary',
};

const PER_PAGE = 50;
const money = (value: number): string => '$' + value.toLocaleString('en-US');
const toIso = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function sortValue(invoice: Invoice, key: SortKey): string | number {
    switch (key) {
        case 'status':
            return STATUS_ORDER[invoice.status];
        case 'issued':
        case 'due':
            return invoice[key].getTime();
        case 'paid':
            return invoice.paid?.getTime() ?? 0;
        case 'method':
            return invoice.method ?? '';
        default:
            return invoice[key];
    }
}

export default function Invoices() {
    const [rows, setRows] = useState<Invoice[]>(generateInvoices);
    const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>(
        'all',
    );
    const [customerFilter, setCustomerFilter] = useState<string | null>(null);
    const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({
        key: 'status',
        dir: 1,
    });
    const [page, setPage] = useState(0);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [drawerOpen, setDrawerOpen] = useState(false);

    const filtered = useMemo(() => {
        const result = rows.filter(
            (row) =>
                (statusFilter === 'all' || row.status === statusFilter) &&
                (!customerFilter || row.customer === customerFilter),
        );

        return result.sort((a, b) => {
            const x = sortValue(a, sort.key);
            const y = sortValue(b, sort.key);
            const compare = x < y ? -1 : x > y ? 1 : 0;

            return (
                compare * sort.dir ||
                b.issued.getTime() - a.issued.getTime() ||
                a.id.localeCompare(b.id)
            );
        });
    }, [rows, statusFilter, customerFilter, sort]);

    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, pages - 1);
    const view = filtered.slice(
        currentPage * PER_PAGE,
        (currentPage + 1) * PER_PAGE,
    );
    const allSelected =
        view.length > 0 && view.every((row) => selected.has(row.id));
    const someSelected = view.some((row) => selected.has(row.id));

    const toggleRow = (id: string) =>
        setSelected((current) => {
            const next = new Set(current);

            if (!next.delete(id)) {
                next.add(id);
            }

            return next;
        });

    const exportCsv = (list: Invoice[]) => {
        const header = [
            'Invoice',
            'Customer',
            'Status',
            'Amount',
            'Issued',
            'Due',
            'Contract',
            'Paid',
            'Method',
        ];
        const lines = [header.join(',')].concat(
            list.map((i) =>
                [
                    i.id,
                    `"${i.customer}"`,
                    i.status,
                    i.amount,
                    toIso(i.issued),
                    toIso(i.due),
                    i.contract,
                    i.paid ? toIso(i.paid) : '',
                    i.method ?? '',
                ].join(','),
            ),
        );
        const link = document.createElement('a');
        link.href = URL.createObjectURL(
            new Blob([lines.join('\n')], { type: 'text/csv' }),
        );
        link.download = 'invoices.csv';
        link.click();
        toast(`Exported ${list.length} invoices`);
    };

    const markPaid = (ids: Set<string>) =>
        setRows((current) =>
            current.map((row) =>
                ids.has(row.id) && row.status !== 'paid'
                    ? {
                          ...row,
                          status: 'paid',
                          paid: TODAY,
                          method: METHODS[2],
                      }
                    : row,
            ),
        );

    const bulk = (action: 'remind' | 'paid' | 'export' | 'clear') => {
        const count = selected.size;

        if (action === 'export') {
            exportCsv(rows.filter((row) => selected.has(row.id)));

            return;
        }

        if (action === 'paid') {
            markPaid(selected);
            toast(`${count} invoice${count > 1 ? 's' : ''} marked as paid`);
        }

        if (action === 'remind') {
            toast(`Reminder sent for ${count} invoice${count > 1 ? 's' : ''}`);
        }

        setSelected(new Set());
    };

    const createInvoice = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const invoice: Invoice = {
            id: 'INV-' + String(rows.length + 1).padStart(5, '0'),
            customer: String(data.get('customer')),
            status: String(data.get('status')) as InvoiceStatus,
            amount: Number(data.get('amount')),
            issued: new Date(String(data.get('issued')) + 'T00:00:00'),
            due: new Date(String(data.get('due')) + 'T00:00:00'),
            contract: String(data.get('contract') || 'CT-1000'),
            paid: null,
            method: null,
        };
        setRows((current) => [invoice, ...current]);
        setDrawerOpen(false);
        toast(`Created ${invoice.id}`);
    };

    const sortBy = (key: SortKey) =>
        setSort((current) =>
            current.key === key
                ? { key, dir: current.dir === 1 ? -1 : 1 }
                : { key, dir: 1 },
        );

    return (
        <>
            <Head title="Invoices" />

            <Page>
                <PageHeader
                    title="Invoices"
                    actions={
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => exportCsv(filtered)}
                            >
                                <Download className="size-3.5" />
                                Export
                            </Button>
                            <Button
                                size="sm"
                                onClick={() => setDrawerOpen(true)}
                            >
                                <Plus className="size-3.5" />
                                New invoice
                            </Button>
                        </>
                    }
                />

                <PageFilters>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Building2 className="size-3.5" />
                                {customerFilter ?? 'Filter by Customer'}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            className="max-h-80 overflow-auto"
                        >
                            <DropdownMenuItem
                                onSelect={() => setCustomerFilter(null)}
                            >
                                All customers
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {CUSTOMERS.map((customer) => (
                                <DropdownMenuItem
                                    key={customer}
                                    onSelect={() => {
                                        setCustomerFilter(customer);
                                        setPage(0);
                                    }}
                                >
                                    {customer}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <ListFilter className="size-3.5" />
                                {statusFilter === 'all'
                                    ? 'Filter'
                                    : 'Status: ' +
                                      STATUS_FILTERS.find(
                                          (f) => f.value === statusFilter,
                                      )?.label}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            {STATUS_FILTERS.map((filter) => (
                                <DropdownMenuItem
                                    key={filter.value}
                                    onSelect={() => {
                                        setStatusFilter(filter.value);
                                        setPage(0);
                                    }}
                                >
                                    {filter.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </PageFilters>

                <PageBody className="flex flex-col overflow-hidden">
                    {selected.size > 0 && (
                        <div className="flex flex-none items-center gap-2 border-b bg-popover px-3 py-1.5 text-xs">
                            <span className="mr-2 text-text-secondary">
                                {selected.size} selected
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => bulk('remind')}
                            >
                                <Bell className="size-3.5" />
                                Send reminder
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => bulk('paid')}
                            >
                                <CheckCircle2 className="size-3.5" />
                                Mark as paid
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => bulk('export')}
                            >
                                <Download className="size-3.5" />
                                Export
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="ml-auto"
                                onClick={() => bulk('clear')}
                            >
                                Clear
                            </Button>
                        </div>
                    )}

                    <div className="min-h-0 flex-1 overflow-auto">
                        <table className="w-full min-w-[1180px] border-separate border-spacing-0 text-xs">
                            <thead>
                                <tr>
                                    <th className="sticky top-0 z-[2] h-[30px] w-9 border-r border-b bg-background px-2.5">
                                        <Checkbox
                                            checked={
                                                allSelected
                                                    ? true
                                                    : someSelected
                                                      ? 'indeterminate'
                                                      : false
                                            }
                                            onCheckedChange={(checked) =>
                                                setSelected((current) => {
                                                    const next = new Set(
                                                        current,
                                                    );
                                                    view.forEach((row) =>
                                                        checked
                                                            ? next.add(row.id)
                                                            : next.delete(
                                                                  row.id,
                                                              ),
                                                    );

                                                    return next;
                                                })
                                            }
                                            aria-label="Select all"
                                        />
                                    </th>
                                    <th className="sticky top-0 z-[2] h-[30px] w-11 border-r border-b bg-background" />
                                    {COLUMNS.map((column) => (
                                        <th
                                            key={column.key}
                                            className="sticky top-0 z-[2] h-[30px] border-r border-b bg-background px-2.5 text-left font-normal text-muted-foreground last:border-r-0"
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    sortBy(column.key)
                                                }
                                                className="flex items-center gap-2.5 hover:text-foreground"
                                            >
                                                {column.label}
                                                <ArrowUp
                                                    className={cn(
                                                        'size-3.5 opacity-0',
                                                        sort.key ===
                                                            column.key &&
                                                            'opacity-100',
                                                        sort.key ===
                                                            column.key &&
                                                            sort.dir === -1 &&
                                                            'rotate-180',
                                                    )}
                                                />
                                            </button>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {view.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={COLUMNS.length + 2}
                                            className="p-16 text-center text-muted-foreground"
                                        >
                                            No invoices match these filters.
                                        </td>
                                    </tr>
                                )}
                                {view.map((invoice, n) => (
                                    <tr
                                        key={invoice.id}
                                        className={cn(
                                            'group',
                                            selected.has(invoice.id)
                                                ? 'bg-sidebar-accent'
                                                : 'hover:bg-muted',
                                        )}
                                    >
                                        <td className="h-[30px] border-r border-b px-2.5">
                                            <Checkbox
                                                checked={selected.has(
                                                    invoice.id,
                                                )}
                                                onCheckedChange={() =>
                                                    toggleRow(invoice.id)
                                                }
                                                aria-label={`Select ${invoice.id}`}
                                            />
                                        </td>
                                        <td className="h-[30px] border-r border-b text-center text-muted-foreground tabular-nums">
                                            {currentPage * PER_PAGE + n + 1}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap tabular-nums">
                                            {invoice.id}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap">
                                            {invoice.customer}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5">
                                            <span
                                                className={cn(
                                                    'inline-flex h-[18px] items-center gap-1.5 rounded-sm px-1.5 text-[11px] capitalize before:size-[5px] before:rounded-full before:bg-current',
                                                    STATUS_STYLES[
                                                        invoice.status
                                                    ],
                                                )}
                                            >
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap tabular-nums">
                                            {money(invoice.amount)}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap text-text-secondary tabular-nums">
                                            {formatDate(invoice.issued)}
                                        </td>
                                        <td
                                            className={cn(
                                                'h-[30px] border-r border-b px-2.5 whitespace-nowrap tabular-nums',
                                                invoice.status === 'overdue'
                                                    ? 'text-danger'
                                                    : 'text-text-secondary',
                                            )}
                                        >
                                            {invoice.status === 'overdue'
                                                ? `${daysLate(invoice.due)} days late`
                                                : formatDate(invoice.due)}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap text-text-secondary tabular-nums">
                                            {invoice.contract}
                                        </td>
                                        <td className="h-[30px] border-r border-b px-2.5 whitespace-nowrap text-text-secondary tabular-nums">
                                            {invoice.paid ? (
                                                formatDate(invoice.paid)
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="h-[30px] border-b px-2.5 whitespace-nowrap text-text-secondary">
                                            {invoice.method ?? (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex h-[34px] flex-none items-center gap-2 border-t px-3 text-[11px] text-muted-foreground">
                        <span>
                            {filtered.length
                                ? `${currentPage * PER_PAGE + 1}–${Math.min(filtered.length, (currentPage + 1) * PER_PAGE)} of ${filtered.length}`
                                : '0 results'}
                        </span>
                        <span className="flex-1" />
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={currentPage === 0}
                            onClick={() => setPage(currentPage - 1)}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={currentPage >= pages - 1}
                            onClick={() => setPage(currentPage + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </PageBody>
            </Page>

            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                <SheetContent
                    side="right"
                    className="w-[420px] max-w-full gap-0 sm:max-w-[420px]"
                >
                    <SheetHeader className="border-b">
                        <SheetTitle className="text-xs font-medium">
                            New invoice
                        </SheetTitle>
                    </SheetHeader>
                    <form
                        id="new-invoice"
                        onSubmit={createInvoice}
                        className="flex flex-1 flex-col gap-3.5 overflow-auto p-4"
                    >
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="customer"
                                className="text-[11px] font-normal text-muted-foreground"
                            >
                                Customer
                            </Label>
                            <select
                                id="customer"
                                name="customer"
                                required
                                className="h-8 rounded-sm border bg-background px-2 text-xs outline-none focus-visible:border-ring"
                            >
                                {CUSTOMERS.map((customer) => (
                                    <option key={customer}>{customer}</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="amount"
                                    className="text-[11px] font-normal text-muted-foreground"
                                >
                                    Amount (USD)
                                </Label>
                                <Input
                                    id="amount"
                                    name="amount"
                                    type="number"
                                    min={1}
                                    step={1}
                                    required
                                    placeholder="0"
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="contract"
                                    className="text-[11px] font-normal text-muted-foreground"
                                >
                                    Contract
                                </Label>
                                <Input
                                    id="contract"
                                    name="contract"
                                    placeholder="CT-1000"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="issued"
                                    className="text-[11px] font-normal text-muted-foreground"
                                >
                                    Issue date
                                </Label>
                                <Input
                                    id="issued"
                                    name="issued"
                                    type="date"
                                    required
                                    defaultValue={toIso(TODAY)}
                                />
                            </div>
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="due"
                                    className="text-[11px] font-normal text-muted-foreground"
                                >
                                    Due date
                                </Label>
                                <Input
                                    id="due"
                                    name="due"
                                    type="date"
                                    required
                                    defaultValue={toIso(
                                        new Date(TODAY.getTime() + 30 * 864e5),
                                    )}
                                />
                            </div>
                        </div>
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="status"
                                className="text-[11px] font-normal text-muted-foreground"
                            >
                                Status
                            </Label>
                            <select
                                id="status"
                                name="status"
                                className="h-8 rounded-sm border bg-background px-2 text-xs outline-none focus-visible:border-ring"
                            >
                                <option value="draft">Draft</option>
                                <option value="sent">Sent</option>
                                <option value="upcoming">Upcoming</option>
                            </select>
                        </div>
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="memo"
                                className="text-[11px] font-normal text-muted-foreground"
                            >
                                Memo
                            </Label>
                            <Input
                                id="memo"
                                name="memo"
                                placeholder="Optional note shown on the invoice"
                            />
                        </div>
                    </form>
                    <SheetFooter className="flex-row justify-end border-t">
                        <Button
                            variant="outline"
                            onClick={() => setDrawerOpen(false)}
                        >
                            <X className="size-3.5" />
                            Cancel
                        </Button>
                        <Button type="submit" form="new-invoice">
                            Create invoice
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </>
    );
}
