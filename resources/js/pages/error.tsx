import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import AppLogoIcon from '@/components/app-logo-icon';
import { PageSkeleton } from '@/components/errors/error-panel';
import { Button } from '@/components/ui/button';

const copy: Record<number, { title: string; message: string }> = {
    403: {
        title: 'Access denied',
        message:
            "You don't have permission to view this page. If you think that's a mistake, ask an administrator to update your role.",
    },
    404: {
        title: 'Page not found',
        message:
            'The page you are looking for does not exist, or it has been moved.',
    },
    419: {
        title: 'Session expired',
        message:
            'Your session timed out for security. Reload the page and try again.',
    },
    429: {
        title: 'Too many requests',
        message: 'You are going a little too fast. Wait a moment and retry.',
    },
    500: {
        title: 'Something went wrong',
        message:
            'An unexpected error occurred on our side. It has been logged. Please try again in a moment.',
    },
    503: {
        title: 'Back soon',
        message:
            'The app is down for maintenance. Please check back in a few minutes.',
    },
};

export default function ErrorPage({ status }: { status: number }) {
    const { title, message } = copy[status] ?? copy[500];

    return (
        <>
            <Head title={title} />
            <div className="relative flex h-svh w-full flex-col overflow-hidden">
                <PageSkeleton className="opacity-40" />
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md text-center">
                        <AppLogoIcon className="mx-auto mb-8 h-8 fill-current" />
                        <p className="bg-gradient-to-b from-foreground to-foreground/20 bg-clip-text font-mono text-8xl font-bold tracking-tighter text-transparent">
                            {status}
                        </p>
                        <h1 className="mt-2 text-xl font-semibold">{title}</h1>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                            {message}
                        </p>
                        <div className="mt-6 flex justify-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.history.back()}
                            >
                                <ArrowLeft className="size-4" />
                                Go back
                            </Button>
                            <Button asChild>
                                <Link href="/">
                                    <LayoutGrid className="size-4" />
                                    Home
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
