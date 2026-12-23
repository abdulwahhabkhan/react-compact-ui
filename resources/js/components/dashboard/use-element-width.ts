import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export function useElementWidth<T extends HTMLElement>(): [
    RefObject<T | null>,
    number,
] {
    const ref = useRef<T | null>(null);
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        const observer = new ResizeObserver(([entry]) =>
            setWidth(Math.floor(entry.contentRect.width)),
        );
        observer.observe(element);
        setWidth(Math.floor(element.getBoundingClientRect().width));

        return () => observer.disconnect();
    }, []);

    return [ref, width];
}
