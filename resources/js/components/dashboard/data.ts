export const MONTHS = [
    'Nov',
    'Dec',
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
];
export const COLLECTED = [
    61200, 22400, 318400, 276900, 262300, 285100, 241700, 58900, 79600, 271300,
    286500, 18200,
];
export const INVOICED = [
    72800, 31900, 326200, 284400, 259800, 288300, 246600, 70200, 86300, 322800,
    318900, 104600,
];

export const PLANS = [
    { label: 'Starter', color: 'var(--chart-1)', share: 0.04 },
    { label: 'Growth', color: 'var(--chart-2)', share: 0.08 },
    { label: 'Scale', color: 'var(--chart-3)', share: 0.34 },
    { label: 'Enterprise', color: 'var(--chart-4)', share: 0.54 },
];

export const BY_PLAN = MONTHS.map((_, i) =>
    PLANS.map((plan, j) =>
        Math.round(
            COLLECTED[i] * plan.share * (1 + (((i * 7 + j * 3) % 5) - 2) / 12),
        ),
    ),
);

export const CONTRACT_STATUS = [
    { label: 'Active', value: 38, color: 'var(--chart-5)' },
    { label: 'Expiring', value: 6, color: 'var(--chart-4)' },
    { label: 'Awaiting signature', value: 9, color: 'var(--chart-1)' },
    { label: 'Draft', value: 4, color: 'var(--chart-gray)' },
    { label: 'Ended', value: 2, color: 'var(--text-secondary)' },
];

export const PIPELINE_SOURCE = [
    { label: 'Referral', value: 412500, color: 'var(--chart-1)' },
    { label: 'Event', value: 296000, color: 'var(--chart-2)' },
    { label: 'Website form', value: 148300, color: 'var(--chart-3)' },
    { label: 'Other', value: 94200, color: 'var(--chart-gray)' },
];

export const FUNNEL = [
    { label: 'New', value: 72 },
    { label: 'Qualified', value: 61 },
    { label: 'Proposal', value: 48 },
    { label: 'Negotiation', value: 40 },
    { label: 'Won', value: 31 },
];

export const AGING = [
    { label: 'Current', value: 184200, color: '#1e4fa8' },
    { label: '1–30 days', value: 96400, color: '#2563eb' },
    { label: '31–60 days', value: 61800, color: '#3b82f6' },
    { label: '61–90 days', value: 28500, color: '#60a5fa' },
    { label: '90+ days', value: 14300, color: '#93c5fd' },
];

export const KPIS = [
    {
        label: 'Annual recurring revenue',
        value: '$2,846,400',
        sub: '47 live contracts',
        spark: [2, 2.1, 2.1, 2.3, 2.4, 2.4, 2.7, 2.8, 3],
    },
    {
        label: 'Collected this month',
        value: '$18,200',
        sub: '$286,500 in Sep',
        spark: [3, 2.6, 4.6, 4.4, 4.5, 4.2, 3, 3.2, 4.5, 4.6, 2.6],
    },
    {
        label: 'Customers',
        value: '12',
        sub: 'with a live contract',
        spark: [6, 6, 7, 7, 8, 9, 9, 10, 11, 12],
    },
    {
        label: 'Owed to you',
        value: '$385,200',
        sub: 'overdue',
        danger: '$62,400',
        spark: [3, 3, 3.1, 3, 3.2, 3.4, 4, 4.2, 5.2],
    },
];

export const RENEWALS = [
    { customer: 'Lattice Health', contract: 'CT-1010', value: 64800 },
    { customer: 'Tidewater Labs', contract: 'CT-1024', value: 48200 },
    { customer: 'Zenith Cloudworks', contract: 'CT-1034', value: 91500 },
    { customer: 'Bluefin Robotics', contract: 'CT-1004', value: 33600 },
    { customer: 'Redwood Logistics', contract: 'CT-1019', value: 17400 },
    { customer: 'Vantage Retail', contract: 'CT-1028', value: 112900 },
];

export const OVERDUE = [
    {
        id: 'INV-00031',
        customer: 'Westbrook Energy',
        amount: 14200,
        daysLate: 74,
    },
    {
        id: 'INV-00058',
        customer: 'Pinecrest Media',
        amount: 6800,
        daysLate: 52,
    },
    {
        id: 'INV-00102',
        customer: 'Orbitra Systems',
        amount: 19400,
        daysLate: 41,
    },
    {
        id: 'INV-00117',
        customer: 'Copperleaf Studio',
        amount: 3200,
        daysLate: 33,
    },
    {
        id: 'INV-00164',
        customer: 'Northwind Analytics',
        amount: 11900,
        daysLate: 19,
    },
    {
        id: 'INV-00189',
        customer: 'Silverline Capital',
        amount: 6900,
        daysLate: 8,
    },
];

export const ACTIVITY = [
    {
        title: 'TK-2214 assigned to you',
        detail: 'Can we split this invoice into two payments? · Lattice Health',
        when: '10:25 AM',
    },
    {
        title: 'Reply to TK-2211 within 3m',
        detail: 'How do we add a new teammate? · Orbitra Systems · unassigned',
        when: '10:00 AM',
    },
    {
        title: 'TK-2207 missed its first reply target',
        detail: 'Login codes are not arriving · Tidewater Labs',
        when: '10:00 AM',
    },
    {
        title: 'TK-2190 missed its resolution target',
        detail: 'Can we split this invoice into two payments? · Vantage Retail',
        when: '9:18 AM',
    },
    {
        title: 'CT-1028 renews in 35 days',
        detail: 'Scale plan subscription with Tidewater Labs – $18,720 a year.',
        when: '9:00 AM',
    },
    {
        title: 'TK-2207 assigned to you',
        detail: 'Login codes are not arriving · Tidewater Labs',
        when: '8:00 AM',
    },
];

export const sum = (values: number[]): number =>
    values.reduce((total, value) => total + value, 0);

export const formatCurrency = (value: number): string =>
    '$' + Math.round(value).toLocaleString('en-US');

export const formatCompact = (value: number): string => {
    if (value >= 1e6) {
        return '$' + (value / 1e6).toFixed(value >= 1e7 ? 0 : 1) + 'M';
    }

    if (value >= 1e3) {
        return (
            '$' +
            (value / 1e3).toFixed(value >= 1e5 ? 0 : 1).replace(/\.0$/, '') +
            'K'
        );
    }

    return '$' + value;
};
