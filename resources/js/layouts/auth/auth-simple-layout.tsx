import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import AuthArtwork from '@/components/auth-artwork';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[480px_1fr]">
            <section className="flex items-center justify-center px-6 py-10 lg:justify-start lg:px-20">
                <div className="w-full max-w-80">
                    <Link
                        href={home()}
                        className="mb-7 flex size-[30px] items-center justify-center rounded-lg border bg-popover"
                    >
                        <AppLogoIcon className="size-4 fill-current text-foreground" />
                        <span className="sr-only">{title}</span>
                    </Link>

                    <h1 className="mb-3.5 text-[15px] leading-[18px] font-[440]">
                        {title}
                    </h1>
                    <p className="mb-8 text-[11px] leading-5 text-muted-foreground">
                        {description}
                    </p>

                    {children}

                    <p className="mt-11 text-[10px] leading-4 text-muted-foreground opacity-60">
                        By continuing, you agree to our Terms of Service and
                        Privacy Policy.
                    </p>
                </div>
            </section>

            <AuthArtwork />
        </div>
    );
}
