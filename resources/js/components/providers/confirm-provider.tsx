import type { VariantProps } from 'class-variance-authority';
import { AlertCircle } from 'lucide-react';
import { createContext, useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { buttonVariants } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];

export type ConfirmOptions = {
    /** Dialog heading. */
    title: string;
    /** Supporting copy below the title. Accepts a string or JSX. */
    description?: ReactNode;
    /** Confirm button label. Defaults to "Confirm". */
    confirmLabel?: string;
    /** Cancel button label. Defaults to "Cancel". */
    cancelLabel?: string;
    /** Confirm button variant. Defaults to "default"; use "destructive" for deletes. */
    confirmVariant?: ButtonVariant;
    /**
     * Runs when the user clicks confirm. Resolving closes the dialog;
     * rejecting keeps it open and shows the error inside it so the user can
     * retry or cancel. Wrap Inertia visits with `inertiaPromise`.
     */
    onConfirm: () => Promise<void> | void;
};

/** Opens the dialog. Resolves true once `onConfirm` succeeds, false when dismissed. */
export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

export const ConfirmContext = createContext<ConfirmFn | null>(null);

const UNEXPECTED = 'Something went wrong. Please try again.';

/** Turns an Inertia error bag, Error or string into display messages. */
function errorMessages(error: unknown): string[] {
    if (typeof error === 'string' && error.trim()) {
        return [error];
    }

    if (error instanceof Error && error.message.trim()) {
        return [error.message];
    }

    if (error && typeof error === 'object' && !Array.isArray(error)) {
        const messages = Object.values(error as Record<string, unknown>).filter(
            (message): message is string =>
                typeof message === 'string' && message.trim() !== '',
        );

        if (messages.length > 0) {
            return messages;
        }
    }

    return [UNEXPECTED];
}

/** Hosts the single app-wide confirmation dialog and exposes `confirm()` via `useConfirm`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions | null>(null);
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);
    const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);

    const settle = useCallback((confirmed: boolean) => {
        resolveRef.current?.(confirmed);
        resolveRef.current = null;
        setOpen(false);
    }, []);

    const confirm = useCallback<ConfirmFn>((next) => {
        // A dialog still open is treated as dismissed.
        resolveRef.current?.(false);

        setOptions(next);
        setErrors([]);
        setBusy(false);
        setOpen(true);

        return new Promise<boolean>((resolve) => {
            resolveRef.current = resolve;
        });
    }, []);

    const handleConfirm = async () => {
        if (!options) {
            return;
        }

        setBusy(true);
        setErrors([]);

        try {
            await options.onConfirm();
            settle(true);
        } catch (error) {
            setErrors(errorMessages(error));
        } finally {
            setBusy(false);
        }
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}

            <Dialog
                open={open}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !busy) {
                        settle(false);
                    }
                }}
            >
                <DialogContent
                    role="alertdialog"
                    className="sm:max-w-sm [&>button:last-child]:hidden"
                    onEscapeKeyDown={(event) => {
                        if (busy) {
                            event.preventDefault();
                        }
                    }}
                    onInteractOutside={(event) => {
                        if (busy) {
                            event.preventDefault();
                        }
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>{options?.title}</DialogTitle>
                        {options?.description && (
                            <DialogDescription asChild>
                                <div className="[&_strong]:font-semibold [&_strong]:text-foreground">
                                    {options.description}
                                </div>
                            </DialogDescription>
                        )}
                    </DialogHeader>

                    {errors.length > 0 && (
                        <div
                            role="alert"
                            className="flex gap-2.5 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                        >
                            <AlertCircle className="mt-0.5 size-4 shrink-0" />
                            <div className="space-y-0.5">
                                {errors.map((message) => (
                                    <p key={message}>{message}</p>
                                ))}
                            </div>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={() => settle(false)}
                        >
                            {options?.cancelLabel ?? 'Cancel'}
                        </Button>
                        <Button
                            type="button"
                            variant={options?.confirmVariant ?? 'default'}
                            disabled={busy}
                            onClick={() => void handleConfirm()}
                        >
                            {busy && <Spinner className="size-3.5" />}
                            {options?.confirmLabel ?? 'Confirm'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </ConfirmContext.Provider>
    );
}
