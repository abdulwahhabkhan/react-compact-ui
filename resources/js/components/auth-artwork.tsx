import { useEffect, useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';

const SATELLITES = [
    { color: '#635bff', path: 'M3 6h18v12H3zM3 10h18' },
    {
        color: '#16a34a',
        path: 'M20 15a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z',
    },
    { color: '#d97706', path: 'M3 7h12v10H3zM15 11l6-3v8l-6-3' },
    { color: '#0ea5e9', path: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4' },
    { color: '#e11d48', path: 'M3 5h18v14H3zM3 7l9 6 9-6' },
];

const CAPTIONS = [
    [
        'Every tool, one source of truth',
        'Payments, chats, calls and calendars flow in and back out.',
    ],
    [
        'Invoices that chase themselves',
        'Reminders go out on schedule, and payments are matched as they land.',
    ],
    [
        'See the whole pipeline',
        'From first lead to signed contract, every stage in one view.',
    ],
    [
        'Built for small teams',
        'Shared inboxes, tasks and notes without another tool to manage.',
    ],
];

export default function AuthArtwork() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const timer = setTimeout(
            () => setIndex((current) => (current + 1) % CAPTIONS.length),
            5000,
        );

        return () => clearTimeout(timer);
    }, [index]);

    return (
        <section
            aria-hidden="true"
            className="relative m-2.5 hidden overflow-hidden rounded-[10px] border bg-popover lg:block dark:bg-[#121213]"
        >
            <div className="absolute -top-30 -left-30 h-[420px] w-[520px] rounded-full bg-[#6d28d9] opacity-35 blur-[80px]" />
            <div className="absolute -right-20 -bottom-30 h-[360px] w-[420px] rounded-full bg-[#0e7490] opacity-35 blur-[80px]" />
            <div className="absolute top-[40%] left-[45%] h-[300px] w-[360px] rounded-full bg-[#be185d] opacity-18 blur-[80px]" />
            <div className="absolute inset-0 bg-[radial-gradient(var(--grid)_1px,transparent_1px)] bg-size-[14px_14px]" />

            <div className="absolute inset-0 flex items-center justify-center">
                <div className="absolute size-[300px] animate-[spin_40s_linear_infinite] rounded-full border border-dashed border-foreground/10 motion-reduce:animate-none">
                    {SATELLITES.map((satellite, i) => {
                        const angle =
                            (i / SATELLITES.length) * 2 * Math.PI - Math.PI / 2;

                        return (
                            <div
                                key={satellite.color}
                                className="absolute flex size-[46px] animate-[spin_40s_linear_infinite_reverse] items-center justify-center rounded-xl border bg-card motion-reduce:animate-none"
                                style={{
                                    left: 150 + 150 * Math.cos(angle) - 23,
                                    top: 150 + 150 * Math.sin(angle) - 23,
                                }}
                            >
                                <span
                                    className="flex size-[30px] items-center justify-center rounded-lg"
                                    style={{ background: satellite.color }}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="size-[18px] fill-none stroke-white"
                                        strokeWidth={1.8}
                                        strokeLinejoin="round"
                                        strokeLinecap="round"
                                    >
                                        <path d={satellite.path} />
                                    </svg>
                                </span>
                            </div>
                        );
                    })}
                </div>
                <div className="relative z-10 size-25 rounded-3xl bg-[#7c3aed]/20 p-2.5 shadow-[0_0_60px_rgba(124,58,237,.25)]">
                    <div className="flex size-full items-center justify-center rounded-[18px] border bg-background">
                        <AppLogoIcon className="size-10 fill-current text-foreground" />
                    </div>
                </div>
            </div>

            <div className="absolute inset-x-0 bottom-9 text-center">
                <div key={index} className="animate-in duration-300 fade-in">
                    <b className="mb-2.5 block text-xs font-[440]">
                        {CAPTIONS[index][0]}
                    </b>
                    <span className="text-xs text-text-secondary">
                        {CAPTIONS[index][1]}
                    </span>
                </div>
                <div className="mt-5 flex justify-center gap-1.5">
                    {CAPTIONS.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            aria-label={`Slide ${i + 1}`}
                            onClick={() => setIndex(i)}
                            className={`relative h-[3px] overflow-hidden rounded-sm bg-border ${i === index ? 'w-[34px]' : 'w-3.5'}`}
                        >
                            {i === index && (
                                <i
                                    key={index}
                                    className="absolute inset-y-0 left-0 w-0 animate-[fill_5s_linear_forwards] bg-text-secondary"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
