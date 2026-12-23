import { useSyncExternalStore } from 'react';

export type LayoutMode = 'sidebar' | 'header';

const STORAGE_KEY = 'layout-mode';
const listeners = new Set<() => void>();

const read = (): LayoutMode => {
    if (typeof window === 'undefined') {
        return 'sidebar';
    }

    return localStorage.getItem(STORAGE_KEY) === 'header'
        ? 'header'
        : 'sidebar';
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);

    return () => listeners.delete(callback);
};

export function useLayoutMode() {
    const layoutMode = useSyncExternalStore(
        subscribe,
        read,
        () => 'sidebar' as LayoutMode,
    );

    const setLayoutMode = (mode: LayoutMode): void => {
        localStorage.setItem(STORAGE_KEY, mode);
        listeners.forEach((listener) => listener());
    };

    return { layoutMode, setLayoutMode } as const;
}
