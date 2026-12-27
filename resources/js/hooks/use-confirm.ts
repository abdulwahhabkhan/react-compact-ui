import { useContext } from 'react';
import { ConfirmContext } from '@/components/providers/confirm-provider';
import type {
    ConfirmFn,
    ConfirmOptions,
} from '@/components/providers/confirm-provider';

export type { ConfirmFn, ConfirmOptions };

/**
 * Returns `confirm()`, which opens the app-wide confirmation dialog.
 *
 * @example
 *   const confirm = useConfirm();
 *
 *   confirm({
 *       title: 'Delete product?',
 *       description: <><strong>{product.name}</strong> will be removed.</>,
 *       confirmLabel: 'Delete',
 *       confirmVariant: 'destructive',
 *       onConfirm: () =>
 *           inertiaPromise((resolve, reject) =>
 *               router.delete(destroy.url(product.id), {
 *                   onSuccess: resolve,
 *                   onError: reject,
 *               }),
 *           ),
 *   });
 */
export function useConfirm(): ConfirmFn {
    const confirm = useContext(ConfirmContext);

    if (!confirm) {
        throw new Error('useConfirm must be used inside <ConfirmProvider>.');
    }

    return confirm;
}

/**
 * Wraps an Inertia visit in a Promise for `onConfirm`: resolves on success,
 * rejects with the validation error bag so the dialog can show it.
 */
export function inertiaPromise(
    visit: (
        resolve: () => void,
        reject: (errors: Record<string, string>) => void,
    ) => void,
): Promise<void> {
    return new Promise<void>((resolve, reject) => visit(resolve, reject));
}
