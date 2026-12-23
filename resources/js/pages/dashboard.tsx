import { Head } from '@inertiajs/react';
import { ArrowRight, LayoutGrid, Mail, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import {
    BarChart,
    DonutChart,
    LineChart,
    Sparkline,
    StackedBarChart,
} from '@/components/dashboard/charts';
import {
    ACTIVITY,
    AGING,
    BY_PLAN,
    COLLECTED,
    CONTRACT_STATUS,
    formatCompact,
    formatCurrency,
    FUNNEL,
    INVOICED,
    KPIS,
    MONTHS,
    OVERDUE,
    PIPELINE_SOURCE,
    PLANS,
    RENEWALS,
    sum,
} from '@/components/dashboard/data';
import { Page, PageBody, PageFilters, PageHeader } from '@/components/page';
import { cn } from '@/lib/utils';

const DASHBOARD_TABS = [
    'Overview',
    'Revenue',
    'Renewals',
    'Pipeline',
    'Support',
    'Relationships',
];
const RANGES = [3, 6, 12];

function Card({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col rounded-md border bg-card',
                className,
            )}
        >
            {children}
        </div>
    );
}

function CardHeader({
    title,
    link,
    children,
}: {
    title: string;
    link?: string;
    children?: ReactNode;
}) {
    return (
        <div className="flex h-[34px] flex-none items-center gap-2 border-b px-3">
            <h2 className="flex-1 truncate text-xs font-[440]">{title}</h2>
            {children}
            {link && (
                <button
                    type="button"
                    className="inline-flex items-center gap-1 text-[11px] whitespace-nowrap text-muted-foreground hover:text-foreground"
                >
                    {link}
                    <ArrowRight className="size-3" />
                </button>
            )}
        </div>
    );
}

function RangeToggle({
    value,
    onChange,
}: {
    value: number;
    onChange: (range: number) => void;
}) {
    return (
        <div className="mr-2 flex gap-0.5 rounded-md border p-0.5">
            {RANGES.map((range) => (
                <button
                    key={range}
                    type="button"
                    onClick={() => onChange(range)}
                    className={cn(
                        'h-5 rounded-sm px-1.5 text-[11px] text-muted-foreground',
                        value === range && 'bg-muted text-foreground',
                    )}
                >
                    {range}M
                </button>
            ))}
        </div>
    );
}

function Legend({
    items,
    square = false,
}: {
    items: { label: string; color: string }[];
    square?: boolean;
}) {
    return (
        <div className="mb-1.5 flex gap-3.5 text-[11px] text-text-secondary">
            {items.map((item) => (
                <span key={item.label} className="flex items-center gap-1.5">
                    <i
                        className={cn(
                            'rounded-xs',
                            square ? 'size-2' : 'h-0.5 w-2.5',
                        )}
                        style={{ background: item.color }}
                    />
                    {item.label}
                </span>
            ))}
        </div>
    );
}

function CustomerChip({ name }: { name: string }) {
    const hue =
        [...name].reduce((acc, char) => acc + char.charCodeAt(0), 0) % 360;

    return (
        <i
            className="inline-block size-4 flex-none rounded-sm"
            style={{
                background: `linear-gradient(135deg, hsl(${hue} 80% 70%), hsl(${(hue + 60) % 360} 70% 60%))`,
            }}
        />
    );
}

function ListRow({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-11 items-center gap-2.5 border-b px-3 py-1.5 last:border-b-0">
            {children}
        </div>
    );
}

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('Overview');
    const [invoicedRange, setInvoicedRange] = useState(12);
    const [planRange, setPlanRange] = useState(6);
    const [reminded, setReminded] = useState<string[]>([]);

    const invoicedMonths = MONTHS.slice(-invoicedRange);
    const planMonths = MONTHS.slice(-planRange);
    const agingTotal = sum(AGING.map((bucket) => bucket.value));
    const pipelineTotal = sum(PIPELINE_SOURCE.map((source) => source.value));

    return (
        <>
            <Head title="Dashboard" />

            <Page>
                <PageHeader
                    title="Dashboard"
                    actions={
                        <>
                            <button
                                type="button"
                                onClick={() => toast('Edit cards (demo)')}
                                className="inline-flex h-6 items-center gap-1.5 rounded-sm border px-2 text-xs text-text-secondary hover:bg-muted hover:text-foreground"
                            >
                                <Pencil className="size-3.5" />
                                Edit Cards
                            </button>
                            <button
                                type="button"
                                onClick={() => toast('Add card (demo)')}
                                className="inline-flex h-6 items-center gap-1.5 rounded-sm bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                            >
                                <Plus className="size-3.5" />
                                Add Card
                            </button>
                        </>
                    }
                />

                <PageFilters>
                    <div className="flex flex-wrap gap-0.5">
                        {DASHBOARD_TABS.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => {
                                    setActiveTab(tab);

                                    if (tab !== 'Overview') {
                                        toast(
                                            `${tab} uses the same cards in this template`,
                                        );
                                    }
                                }}
                                className={cn(
                                    'flex h-6 items-center gap-2 rounded-sm border border-transparent px-2.5 text-xs whitespace-nowrap text-text-secondary hover:text-foreground',
                                    activeTab === tab &&
                                        'border-border bg-popover text-foreground',
                                )}
                            >
                                <LayoutGrid className="size-3.5" />
                                {tab}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => toast('Add dashboard (demo)')}
                            className="flex h-6 items-center gap-2 rounded-sm px-2.5 text-xs whitespace-nowrap text-text-secondary hover:text-foreground"
                        >
                            <Plus className="size-3.5" />
                            Add Dashboard
                        </button>
                    </div>
                </PageFilters>

                <PageBody className="p-3">
                    <section className="mb-2.5 grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
                        {KPIS.map((kpi) => (
                            <Card
                                key={kpi.label}
                                className="min-h-23 flex-row justify-between gap-3 px-3 pt-2 pb-2.5 hover:border-muted-foreground"
                            >
                                <div className="min-w-0">
                                    <div className="mt-1 text-xs leading-[18px] text-muted-foreground">
                                        {kpi.label}
                                    </div>
                                    <div className="my-1 text-xl leading-[26px] tabular-nums">
                                        {kpi.value}
                                    </div>
                                    <div className="text-[11px] leading-[18px] text-muted-foreground">
                                        {kpi.danger && (
                                            <span className="text-danger">
                                                {kpi.danger}{' '}
                                            </span>
                                        )}
                                        {kpi.sub}
                                    </div>
                                </div>
                                <div className="mt-2 self-center">
                                    <Sparkline values={kpi.spark} />
                                </div>
                            </Card>
                        ))}
                    </section>

                    <section className="mb-2.5 grid gap-2.5 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
                        <Card>
                            <CardHeader
                                title="Collected vs invoiced"
                                link="Transactions"
                            >
                                <RangeToggle
                                    value={invoicedRange}
                                    onChange={setInvoicedRange}
                                />
                            </CardHeader>
                            <div className="px-3 py-2.5">
                                <Legend
                                    items={[
                                        {
                                            label: 'Collected',
                                            color: 'var(--chart-1)',
                                        },
                                        {
                                            label: 'Invoiced',
                                            color: 'var(--chart-2)',
                                        },
                                    ]}
                                />
                                <LineChart
                                    labels={invoicedMonths}
                                    formatTitle={(label) =>
                                        label +
                                        (MONTHS.indexOf(label) < 2
                                            ? ' 2025'
                                            : ' 2026')
                                    }
                                    series={[
                                        {
                                            label: 'Collected',
                                            color: 'var(--chart-1)',
                                            values: COLLECTED.slice(
                                                -invoicedRange,
                                            ),
                                        },
                                        {
                                            label: 'Invoiced',
                                            color: 'var(--chart-2)',
                                            values: INVOICED.slice(
                                                -invoicedRange,
                                            ),
                                        },
                                    ]}
                                />
                            </div>
                        </Card>
                        <Card>
                            <CardHeader
                                title="Contracts by status"
                                link="Contracts"
                            />
                            <div className="flex-1 px-3 py-2.5">
                                <DonutChart
                                    items={CONTRACT_STATUS}
                                    centerValue={String(
                                        sum(
                                            CONTRACT_STATUS.map((s) => s.value),
                                        ),
                                    )}
                                    centerLabel="Contracts"
                                />
                            </div>
                        </Card>
                    </section>

                    <section className="mb-2.5 grid gap-2.5 lg:grid-cols-2">
                        <Card>
                            <CardHeader title="Pipeline funnel" link="Leads" />
                            <div className="min-h-[210px] flex-1 px-3 py-2.5">
                                <div className="flex h-full flex-col justify-center gap-3">
                                    {FUNNEL.map((stage, i) => (
                                        <div
                                            key={stage.label}
                                            className="grid grid-cols-[96px_1fr_110px] items-center gap-2 text-xs"
                                        >
                                            <span>{stage.label}</span>
                                            <span className="flex items-center gap-2">
                                                <i
                                                    className="h-[18px] rounded-xs bg-chart-1 transition-[width] duration-400"
                                                    style={{
                                                        width: `${(stage.value / FUNNEL[0].value) * 85}%`,
                                                    }}
                                                />
                                                <span className="tabular-nums">
                                                    {stage.value}
                                                </span>
                                            </span>
                                            <span className="text-right text-[11px] text-muted-foreground tabular-nums">
                                                {i
                                                    ? `${Math.round((stage.value / FUNNEL[i - 1].value) * 100)}% carried on`
                                                    : ''}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Card>
                        <Card>
                            <CardHeader
                                title="Pipeline by source"
                                link="Leads"
                            />
                            <div className="flex-1 px-3 py-2.5">
                                <DonutChart
                                    items={PIPELINE_SOURCE}
                                    centerValue={formatCompact(
                                        pipelineTotal,
                                    ).replace('.0', '')}
                                    centerLabel="Open pipeline"
                                    formatValue={formatCompact}
                                />
                            </div>
                        </Card>
                    </section>

                    <section className="mb-2.5 grid gap-2.5 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
                        <Card>
                            <CardHeader
                                title="Collected by plan"
                                link="Transactions"
                            >
                                <RangeToggle
                                    value={planRange}
                                    onChange={setPlanRange}
                                />
                            </CardHeader>
                            <div className="px-3 py-2.5">
                                <Legend items={PLANS} square />
                                <StackedBarChart
                                    labels={planMonths}
                                    stacks={BY_PLAN.slice(-planRange)}
                                    parts={PLANS}
                                />
                            </div>
                        </Card>
                        <Card>
                            <CardHeader
                                title="Collected per month"
                                link="Transactions"
                            />
                            <div className="px-3 py-2.5">
                                <BarChart
                                    labels={MONTHS}
                                    values={COLLECTED}
                                    color="var(--chart-1)"
                                />
                            </div>
                        </Card>
                    </section>

                    <Card className="mb-3.5 px-3 py-2.5">
                        <div className="mb-3 flex justify-between text-xs text-muted-foreground">
                            <span>Receivables by age</span>
                            <b className="font-normal text-foreground tabular-nums">
                                {formatCurrency(agingTotal)}
                            </b>
                        </div>
                        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-[3px]">
                            {AGING.map((bucket) => (
                                <i
                                    key={bucket.label}
                                    className="block h-full"
                                    title={`${bucket.label}: ${formatCurrency(bucket.value)}`}
                                    style={{
                                        width: `${(bucket.value / agingTotal) * 100}%`,
                                        background: bucket.color,
                                    }}
                                />
                            ))}
                        </div>
                        <div className="mt-2.5 grid grid-cols-5">
                            {AGING.map((bucket) => (
                                <div
                                    key={bucket.label}
                                    className="flex flex-col gap-1 text-[11px] text-muted-foreground"
                                >
                                    <span className="flex items-center gap-1.5">
                                        <i
                                            className="size-2 rounded-xs"
                                            style={{ background: bucket.color }}
                                        />
                                        {bucket.label}
                                    </span>
                                    <b className="text-xs font-normal text-foreground tabular-nums">
                                        {formatCurrency(bucket.value)}
                                    </b>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <section className="grid gap-2.5 lg:grid-cols-2 xl:grid-cols-3">
                        <Card>
                            <CardHeader
                                title="Renewals coming up"
                                link="Contracts"
                            />
                            {RENEWALS.map((renewal) => (
                                <ListRow key={renewal.contract}>
                                    <div className="min-w-0 flex-1">
                                        <b className="flex items-center gap-2 truncate text-xs font-normal">
                                            <CustomerChip
                                                name={renewal.customer}
                                            />
                                            {renewal.customer}
                                        </b>
                                        <span className="mt-1 block truncate text-[11px] text-muted-foreground tabular-nums">
                                            {renewal.contract} ·{' '}
                                            {formatCurrency(renewal.value)} / yr
                                        </span>
                                    </div>
                                    <span className="inline-flex h-[18px] items-center gap-1.5 rounded bg-warning-bg px-1.5 text-[11px] text-warning before:size-[5px] before:rounded-full before:bg-current">
                                        Expiring
                                    </span>
                                </ListRow>
                            ))}
                        </Card>
                        <Card>
                            <CardHeader
                                title="Overdue invoices"
                                link="Invoices"
                            />
                            {OVERDUE.map((invoice) => {
                                const sent = reminded.includes(invoice.id);

                                return (
                                    <ListRow key={invoice.id}>
                                        <div className="min-w-0 flex-1">
                                            <b className="flex items-center gap-2 truncate text-xs font-normal">
                                                <CustomerChip
                                                    name={invoice.customer}
                                                />
                                                {invoice.customer}
                                            </b>
                                            <span className="mt-1 block truncate text-[11px] text-muted-foreground tabular-nums">
                                                {invoice.id} ·{' '}
                                                {formatCurrency(invoice.amount)}{' '}
                                                ·{' '}
                                                <span className="text-danger">
                                                    {invoice.daysLate} days late
                                                </span>
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            title="Send reminder"
                                            onClick={() => {
                                                setReminded((current) => [
                                                    ...current,
                                                    invoice.id,
                                                ]);
                                                toast(
                                                    `Reminder sent for ${invoice.id}`,
                                                );
                                            }}
                                            className={cn(
                                                'inline-flex size-6 items-center justify-center rounded-sm border bg-background text-text-secondary hover:border-muted-foreground hover:text-foreground',
                                                sent && 'text-success',
                                            )}
                                        >
                                            <Mail className="size-3.5" />
                                        </button>
                                    </ListRow>
                                );
                            })}
                        </Card>
                        <Card className="lg:col-span-2 xl:col-span-1">
                            <CardHeader title="Recent activity" link="Inbox" />
                            {ACTIVITY.map((item, i) => (
                                <ListRow key={i}>
                                    <span className="mt-1.5 size-[5px] flex-none self-start rounded-full bg-chart-1" />
                                    <div className="min-w-0 flex-1">
                                        <b className="block truncate text-xs font-normal">
                                            {item.title}
                                        </b>
                                        <span className="mt-1 block truncate text-[11px] text-muted-foreground">
                                            {item.detail}
                                        </span>
                                    </div>
                                    <span className="self-start text-[11px] whitespace-nowrap text-muted-foreground">
                                        {item.when}
                                    </span>
                                </ListRow>
                            ))}
                        </Card>
                    </section>
                </PageBody>
            </Page>
        </>
    );
}
