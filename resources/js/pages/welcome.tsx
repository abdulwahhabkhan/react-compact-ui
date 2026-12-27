import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    KeyRound,
    LayoutGrid,
    Moon,
    Receipt,
    ShieldCheck,
} from 'lucide-react';
import type { CSSProperties, PointerEvent } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import LoginLinks from '@/components/login-links';
import { dashboard, login, register } from '@/routes';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const features = [
    {
        name: 'Dashboard',
        blurb: 'Charts and KPIs laid out in a dense, readable grid.',
        Icon: LayoutGrid,
    },
    {
        name: 'Invoices',
        blurb: 'Filter, sort, select and export, with every filter kept in the URL.',
        Icon: Receipt,
    },
    {
        name: 'Secure sign-in',
        blurb: 'Passwords, two-factor authentication and passkeys out of the box.',
        Icon: ShieldCheck,
    },
    {
        name: 'Passkeys',
        blurb: 'Passwordless login with WebAuthn, ready to switch on.',
        Icon: KeyRound,
    },
    {
        name: 'Light and dark',
        blurb: 'A compact theme that follows your device or your choice.',
        Icon: Moon,
    },
];

export default function Welcome() {
    const { auth, name } = usePage().props;

    const trackPointer = (event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.style.setProperty('--mx', `${event.clientX}px`);
        event.currentTarget.style.setProperty('--my', `${event.clientY}px`);
    };

    return (
        <>
            <Head title="Welcome">
                <link
                    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@1,9..144,400&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div
                onPointerMove={trackPointer}
                className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#08080b] text-zinc-100"
            >
                <div className="absolute inset-0 -z-10">
                    <div className="landing-drift absolute -top-48 left-1/4 size-[680px] rounded-full bg-indigo-600/25 blur-[150px]" />
                    <div
                        className="landing-drift absolute right-0 bottom-0 size-[520px] rounded-full bg-fuchsia-500/15 blur-[150px]"
                        style={{
                            animationDelay: '-7s',
                            animationDirection: 'reverse',
                        }}
                    />
                    <div
                        className="absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage:
                                'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
                            backgroundSize: '48px 48px',
                            maskImage:
                                'radial-gradient(ellipse at 50% 30%, black, transparent 70%)',
                        }}
                    />
                    <div
                        className="pointer-events-none absolute inset-0 opacity-70"
                        style={{
                            background:
                                'radial-gradient(420px circle at var(--mx, 50%) var(--my, 30%), rgba(129,140,248,0.16), transparent 70%)',
                        }}
                    />
                </div>

                <header className="landing-rise mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-white text-black">
                            <AppLogoIcon className="size-5 fill-current" />
                        </span>
                        <span className="text-base font-semibold">{name}</span>
                    </Link>

                    <nav className="flex items-center gap-2 text-sm">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-full border border-white/15 bg-white/5 px-5 py-2 backdrop-blur transition hover:bg-white/15"
                            >
                                Dashboard →
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="rounded-full px-4 py-2 text-zinc-300 transition hover:text-white"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={register()}
                                    className="rounded-full border border-white/15 bg-white/5 px-5 py-2 backdrop-blur transition hover:bg-white/15"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pt-10 pb-16">
                    <span
                        className="landing-rise mb-6 flex w-fit items-center rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-zinc-300 backdrop-blur"
                        style={delay(100)}
                    >
                        <span className="relative mr-2 flex size-1.5">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-indigo-400 opacity-75 motion-reduce:hidden" />
                            <span className="relative inline-flex size-1.5 rounded-full bg-indigo-400" />
                        </span>
                        Laravel, Inertia and React starter kit
                    </span>

                    <h1
                        style={delay(220)}
                        className="landing-rise max-w-4xl text-5xl leading-[1.02] font-semibold tracking-tight md:text-7xl"
                    >
                        Small details,{' '}
                        <span
                            className="landing-shimmer bg-gradient-to-r from-zinc-100 via-indigo-400 to-zinc-100 bg-clip-text whitespace-nowrap text-transparent"
                            style={{
                                fontFamily: "'Fraunces', serif",
                                fontStyle: 'italic',
                                fontWeight: 400,
                            }}
                        >
                            big productivity.
                        </span>
                    </h1>

                    <p
                        style={delay(360)}
                        className="landing-rise mt-6 max-w-xl text-lg text-zinc-400"
                    >
                        A compact, information-dense interface for admin tools:
                        dashboards, data tables, settings and authentication,
                        all wired up and ready to build on.
                    </p>

                    <div
                        style={delay(480)}
                        className="landing-rise mt-9 flex flex-wrap items-center gap-3"
                    >
                        <Link
                            href={auth.user ? dashboard() : register()}
                            className="group rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black shadow-lg shadow-indigo-950/50 transition hover:bg-zinc-200"
                        >
                            {auth.user ? 'Open dashboard' : 'Get started'}{' '}
                            <ArrowRight className="inline size-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                        {!auth.user && (
                            <Link
                                href={login()}
                                className="rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-medium backdrop-blur transition hover:bg-white/15"
                            >
                                Log in
                            </Link>
                        )}
                    </div>

                    <div
                        style={delay(560)}
                        className="landing-rise dark mt-6 w-full max-w-sm empty:hidden"
                    >
                        <LoginLinks />
                    </div>

                    <div className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {features.map(({ name: title, blurb, Icon }, index) => (
                            <div
                                key={title}
                                style={delay(620 + index * 90)}
                                className="landing-rise group rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.08]"
                            >
                                <span className="grid size-10 place-items-center rounded-xl bg-indigo-500/20 text-indigo-200 ring-1 ring-white/10 transition duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-indigo-500/40">
                                    <Icon className="size-5" />
                                </span>
                                <h3 className="mt-4 font-semibold">{title}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                                    {blurb}
                                </p>
                            </div>
                        ))}
                    </div>
                </main>

                <footer className="py-6 text-center text-xs text-zinc-500">
                    © {new Date().getFullYear()} {name}
                </footer>
            </div>
        </>
    );
}
