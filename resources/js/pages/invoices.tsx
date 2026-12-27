import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    Bell,
    CheckCircle2,
    Download,
    Plus,
    Receipt,
    Search,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { FilterSelect } from '@/components/filter-select';
import { PaginationBar } from '@/components/pagination-bar';
import { frozenShadow, TableScroll } from '@/components/table-scroll';
import { Page, PageBody, PageFilters, PageHeader } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useConfirm } from '@/hooks/use-confirm';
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
const headCell =
    'sticky top-0 h-8 border-b bg-card lg:top-[var(--page-sticky-top,0px)]';
/** Checkbox, row number and invoice number stay put while the table scrolls sideways. */
const frozenCell =
    'sticky z-[1] bg-card group-hover:bg-muted group-data-selected:bg-sidebar-accent';
const ALL_CUSTOMERS = '__all__';
const money = (value: number): string => '$' + value.toLocaleString('en-US');
const compact = (value: string): string =>
    value.toLowerCase().replace(/[^a-z0-9]/g, '');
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

type InvoiceFilters = {
    invoiceSearch: string;
    statusFilter: 'all' | InvoiceStatus;
    customerFilter: string | null;
    sort: { key: SortKey; dir: 1 | -1 };
    page: number;
};

const DEFAULT_SORT_KEY: SortKey = 'status';
const URL_SYNC_DELAY_MS = 250;

/**
 * Reads the filters from the query string, falling back to the default for
 * any value that is missing or not one the page offers.
 */
function readFilters(url: string): InvoiceFilters {
    const params = new URL(url, 'http://localhost').searchParams;
    const status = params.get('status');
    const customer = params.get('customer');
    const sortKey = params.get('sort');
    const page = Number.parseInt(params.get('page') ?? '', 10);

    return {
        invoiceSearch: params.get('invoice') ?? '',
        statusFilter:
            STATUS_FILTERS.find((filter) => filter.value === status)?.value ??
            'all',
        customerFilter:
            customer && CUSTOMERS.includes(customer) ? customer : null,
        sort: {
            key:
                COLUMNS.find((column) => column.key === sortKey)?.key ??
                DEFAULT_SORT_KEY,
            dir: params.get('dir') === 'desc' ? -1 : 1,
        },
        page: Number.isInteger(page) && page > 1 ? page - 1 : 0,
    };
}

/**
 * Builds the query string for the filters, leaving out default values so an
 * unfiltered list keeps a clean URL.
 */
function filtersToQuery(filters: InvoiceFilters): string {
    const params = new URLSearchParams();

    if (filters.invoiceSearch.trim() !== '') {
        params.set('invoice', filters.invoiceSearch.trim());
    }

    if (filters.statusFilter !== 'all') {
        params.set('status', filters.statusFilter);
    }

    if (filters.customerFilter) {
        params.set('customer', filters.customerFilter);
    }

    if (filters.sort.key !== DEFAULT_SORT_KEY) {
        params.set('sort', filters.sort.key);
    }

    if (filters.sort.dir === -1) {
        params.set('dir', 'desc');
    }

    if (filters.page > 0) {
        params.set('page', String(filters.page + 1));
    }

    return params.toString();
}

export default function Invoices() {
    const { url } = usePage();
    const confirm = useConfirm();
    const [initialFilters] = useState(() => readFilters(url));
    const [rows, setRows] = useState<Invoice[]>(generateInvoices);
    const [statusFilter, setStatusFilter] = useState(
        initialFilters.statusFilter,
    );
    const [customerFilter, setCustomerFilter] = useState(
        initialFilters.customerFilter,
    );
    const [invoiceSearch, setInvoiceSearch] = useState(
        initialFilters.invoiceSearch,
    );
    const [sort, setSort] = useState(initialFilters.sort);
    const [page, setPage] = useState(initialFilters.page);
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [drawerOpen, setDrawerOpen] = useState(false);

    const filtered = useMemo(() => {
        const invoiceQuery = compact(invoiceSearch);
        const result = rows.filter(
            (row) =>
                (statusFilter === 'all' || row.status === statusFilter) &&
                (!customerFilter || row.customer === customerFilter) &&
                (!invoiceQuery || compact(row.id).includes(invoiceQuery)),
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
    }, [rows, statusFilter, customerFilter, invoiceSearch, sort]);

    const hasActiveFilters =
        statusFilter !== 'all' ||
        customerFilter !== null ||
        invoiceSearch.trim() !== '';

    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const currentPage = Math.min(page, pages - 1);
    const view = filtered.slice(
        currentPage * PER_PAGE,
        (currentPage + 1) * PER_PAGE,
    );
    useEffect(() => {
        const query = filtersToQuery({
            invoiceSearch,
            statusFilter,
            customerFilter,
            sort,
            page: currentPage,
        });
        const nextUrl = window.location.pathname + (query ? `?${query}` : '');

        if (nextUrl === window.location.pathname + window.location.search) {
            return;
        }

        const timeout = window.setTimeout(() => {
            router.replace({
                url: nextUrl,
                preserveScroll: true,
                preserveState: true,
            });
        }, URL_SYNC_DELAY_MS);

        return () => window.clearTimeout(timeout);
    }, [invoiceSearch, statusFilter, customerFilter, sort, currentPage]);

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
                    icon={Receipt}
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

                <PageFilters variant="card">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            value={invoiceSearch}
                            onChange={(event) => {
                                setInvoiceSearch(event.target.value);
                                setPage(0);
                            }}
                            placeholder="Invoice no."
                            aria-label="Search by invoice number"
                            className="h-8 w-48 rounded pl-7 text-xs md:text-xs"
                            data-test="invoice-search"
                        />
                    </div>
                    <FilterSelect
                        label="Sort by"
                        value={sort.key}
                        options={COLUMNS.map((column) => ({
                            value: column.key,
                            label: column.label,
                        }))}
                        onChange={(key) =>
                            setSort((current) => ({
                                key: key as SortKey,
                                dir: current.dir,
                            }))
                        }
                    />
                    <FilterSelect
                        label="Status"
                        separateFirst
                        value={statusFilter}
                        options={STATUS_FILTERS}
                        isActive={statusFilter !== 'all'}
                        onChange={(value) => {
                            setStatusFilter(value as 'all' | InvoiceStatus);
                            setPage(0);
                        }}
                    />
                    <FilterSelect
                        label="Customer"
                        icon={Users}
                        value={customerFilter ?? ALL_CUSTOMERS}
                        options={[
                            { value: ALL_CUSTOMERS, label: 'All customers' },
                            ...CUSTOMERS.map((customer) => ({
                                value: customer,
                                label: customer,
                            })),
                        ]}
                        isActive={customerFilter !== null}
                        onChange={(value) => {
                            setCustomerFilter(
                                value === ALL_CUSTOMERS ? null : value,
                            );
                            setPage(0);
                        }}
                    />
                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8"
                            onClick={() => {
                                setStatusFilter('all');
                                setCustomerFilter(null);
                                setInvoiceSearch('');
                                setPage(0);
                            }}
                        >
                            <X className="size-3.5" />
                            Clear filters
                        </Button>
                    )}
                </PageFilters>

                <PageBody card>
                    {selected.size > 0 && (
                        <div className="flex flex-none items-center gap-2 border-b bg-muted px-3.5 py-1.5 text-xs">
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
                                onClick={() =>
                                    void confirm({
                                        title: `Mark ${selected.size} invoice${selected.size > 1 ? 's' : ''} as paid?`,
                                        description:
                                            'Their status will change to paid and today will be recorded as the payment date.',
                                        confirmLabel: 'Mark as paid',
                                        onConfirm: () => bulk('paid'),
                                    })
                                }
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

                    <TableScroll>
                        <table className="animate-table w-full min-w-[1180px] border-separate border-spacing-0 text-[13px]">
                            <thead>
                                <tr>
                                    <th
                                        className={cn(
                                            headCell,
                                            'left-0 z-[3] w-9 pr-1 pl-3.5',
                                        )}
                                    >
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
                                    <th
                                        className={cn(
                                            headCell,
                                            'left-9 z-[3] w-11',
                                        )}
                                    />
                                    {COLUMNS.map((column, index) => (
                                        <th
                                            key={column.key}
                                            className={cn(
                                                headCell,
                                                'px-3.5 text-left font-normal text-muted-foreground',
                                                index === 0
                                                    ? cn(
                                                          'left-20 z-[3]',
                                                          frozenShadow,
                                                      )
                                                    : 'z-[2]',
                                            )}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    sortBy(column.key)
                                                }
                                                className="flex items-center gap-1.5 hover:text-foreground"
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
                                        data-selected={
                                            selected.has(invoice.id) ||
                                            undefined
                                        }
                                        className={cn(
                                            'group',
                                            selected.has(invoice.id)
                                                ? 'bg-sidebar-accent'
                                                : 'hover:bg-muted',
                                            '[&>td]:border-b',
                                        )}
                                    >
                                        <td
                                            className={cn(
                                                frozenCell,
                                                'left-0 h-9 pr-1 pl-3.5',
                                            )}
                                        >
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
                                        <td
                                            className={cn(
                                                frozenCell,
                                                'left-9 h-9 text-center text-muted-foreground',
                                            )}
                                        >
                                            {currentPage * PER_PAGE + n + 1}
                                        </td>
                                        <td
                                            className={cn(
                                                frozenCell,
                                                frozenShadow,
                                                'left-20 h-9 px-3.5 font-medium whitespace-nowrap',
                                            )}
                                        >
                                            {invoice.id}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap">
                                            {invoice.customer}
                                        </td>
                                        <td className="h-9 px-3.5">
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
                                        <td className="h-9 px-3.5 whitespace-nowrap">
                                            {money(invoice.amount)}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap text-text-secondary">
                                            {formatDate(invoice.issued)}
                                        </td>
                                        <td
                                            className={cn(
                                                'h-9 px-3.5 whitespace-nowrap',
                                                invoice.status === 'overdue'
                                                    ? 'text-danger'
                                                    : 'text-text-secondary',
                                            )}
                                        >
                                            {invoice.status === 'overdue'
                                                ? `${daysLate(invoice.due)} days late`
                                                : formatDate(invoice.due)}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap text-text-secondary">
                                            {invoice.contract}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap text-text-secondary">
                                            {invoice.paid ? (
                                                formatDate(invoice.paid)
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="h-9 px-3.5 whitespace-nowrap text-text-secondary">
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
                    </TableScroll>

                    <PaginationBar
                        page={currentPage + 1}
                        perPage={PER_PAGE}
                        total={filtered.length}
                        onPage={(p) => setPage(p - 1)}
                    />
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
                                    type="date"
                                    id="issued"
                                    name="issued"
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
                                    type="date"
                                    id="due"
                                    name="due"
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
