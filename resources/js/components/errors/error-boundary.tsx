import { TriangleAlert } from 'lucide-react';
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { ErrorPanel } from '@/components/errors/error-panel';

type Props = {
    children: ReactNode;
    /** Changing this value (e.g. the current URL) clears a caught error. */
    resetKey?: unknown;
    /** Render without the skeleton backdrop, for use around small regions. */
    fallback?: (error: Error, reset: () => void) => ReactNode;
};

type State = { error: Error | null };

/**
 * Catches JavaScript errors thrown while rendering its children, so a bug in
 * one page shows a skeleton with the error instead of a blank white screen.
 */
export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('[ErrorBoundary]', error, info.componentStack);
    }

    componentDidUpdate(prev: Props) {
        if (this.state.error && prev.resetKey !== this.props.resetKey) {
            this.reset();
        }
    }

    reset = () => this.setState({ error: null });

    render() {
        const { error } = this.state;

        if (!error) {
            return this.props.children;
        }

        if (this.props.fallback) {
            return this.props.fallback(error, this.reset);
        }

        return (
            <ErrorPanel
                icon={<TriangleAlert className="size-6" />}
                title="This page hit a problem"
                message="Something went wrong while displaying this page. The rest of the app still works. Try again, or reload the page."
                details={
                    import.meta.env.DEV
                        ? `${error.name}: ${error.message}\n\n${error.stack ?? ''}`
                        : error.message
                }
                onRetry={this.reset}
            />
        );
    }
}
