export type InvoiceStatus = 'draft' | 'sent' | 'overdue' | 'paid' | 'upcoming';

export type Invoice = {
    id: string;
    customer: string;
    status: InvoiceStatus;
    amount: number;
    issued: Date;
    due: Date;
    contract: string;
    paid: Date | null;
    method: string | null;
};

export const CUSTOMERS = [
    'Northwind Analytics',
    'Bluefin Robotics',
    'Copperleaf Studio',
    'Lattice Health',
    'Orbitra Systems',
    'Pinecrest Media',
    'Redwood Logistics',
    'Silverline Capital',
    'Tidewater Labs',
    'Vantage Retail',
    'Westbrook Energy',
    'Zenith Cloudworks',
];

export const METHODS = [
    'Visa ···· 4821',
    'Mastercard ···· 7390',
    'ACH transfer',
    'Wire',
];

export const TODAY = new Date(2026, 8, 27);
const DAY = 864e5;

export function generateInvoices(count = 236): Invoice[] {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    return Array.from({ length: count }, (_, n) => {
        const customerIndex = Math.floor(random() * CUSTOMERS.length);
        const monthsBack = Math.floor(random() * 8) - 1;
        const issued = new Date(2026, 8 - monthsBack, 1);
        const due = new Date(issued.getTime() + 30 * DAY);
        const amount =
            Math.round((100 + random() * random() * 24000) / 10) * 10;
        let status: InvoiceStatus;

        if (monthsBack < 0) {
            status = 'upcoming';
        } else if (due > TODAY) {
            status =
                random() < 0.35 ? 'paid' : random() < 0.12 ? 'draft' : 'sent';
        } else {
            status = random() < 0.88 ? 'paid' : 'overdue';
        }

        const contract =
            'CT-' + (1000 + customerIndex * 3 + Math.floor(random() * 3));
        let paid: Date | null = null;
        let method: string | null = null;

        if (status === 'paid') {
            paid = new Date(
                Math.min(
                    issued.getTime() + (5 + Math.floor(random() * 22)) * DAY,
                    TODAY.getTime(),
                ),
            );
            method = METHODS[Math.floor(random() * METHODS.length)];
        }

        return {
            id: 'INV-' + String(n + 1).padStart(5, '0'),
            customer: CUSTOMERS[customerIndex],
            status,
            amount,
            issued,
            due,
            contract,
            paid,
            method,
        };
    });
}

export const formatDate = (date: Date): string =>
    date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

export const daysLate = (due: Date): number =>
    Math.round((TODAY.getTime() - due.getTime()) / DAY);

export const STATUS_ORDER: Record<InvoiceStatus, number> = {
    overdue: 0,
    sent: 1,
    upcoming: 2,
    draft: 3,
    paid: 4,
};
