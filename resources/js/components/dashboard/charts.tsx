import { useState } from 'react';
import type { ReactNode } from 'react';
import { formatCompact } from './data';
import { useElementWidth } from './use-element-width';

type TooltipRow = { label: string; color: string; value: string };
type TooltipState = { x: number; title: string; rows: TooltipRow[] } | null;

type FrameApi = {
    innerWidth: number;
    innerHeight: number;
    y: (value: number) => number;
    setTooltip: (value: TooltipState) => void;
};

const PAD = { left: 44, right: 6, top: 8, bottom: 22 };
const TICKS = [0, 250000, 500000];
const MAX = 500000;
const axisLabel = 'fill-muted-foreground text-[10px]';
const money = (value: number): string => '$' + value.toLocaleString('en-US');

function ChartTooltip({ tooltip }: { tooltip: TooltipState }) {
    if (!tooltip) {
        return null;
    }

    return (
        <div
            className="pointer-events-none absolute top-0 z-10 min-w-30 rounded-md border bg-popover px-2 py-1.5 text-[11px] shadow-lg"
            style={{ left: tooltip.x, transform: 'translate(-50%, -100%)' }}
        >
            <b className="mb-1 block font-medium">{tooltip.title}</b>
            {tooltip.rows.map((row) => (
                <div
                    key={row.label}
                    className="flex items-center gap-1.5 leading-[18px] text-text-secondary"
                >
                    <i
                        className="size-2 rounded-xs"
                        style={{ background: row.color }}
                    />
                    <span>{row.label}</span>
                    <span className="ml-auto pl-2.5 text-foreground tabular-nums">
                        {row.value}
                    </span>
                </div>
            ))}
        </div>
    );
}

function ChartFrame({
    height,
    children,
}: {
    height: number;
    children: (api: FrameApi) => ReactNode;
}) {
    const [ref, width] = useElementWidth<HTMLDivElement>();
    const [tooltip, setTooltip] = useState<TooltipState>(null);
    const innerWidth = Math.max(0, width - PAD.left - PAD.right);
    const innerHeight = height - PAD.top - PAD.bottom;
    const y = (value: number) =>
        PAD.top + innerHeight - (value / MAX) * innerHeight;

    return (
        <div ref={ref} className="relative w-full" style={{ height }}>
            {width > 0 && (
                <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    className="block overflow-visible"
                >
                    {TICKS.map((tick) => (
                        <g key={tick}>
                            <line
                                x1={PAD.left}
                                x2={width - PAD.right}
                                y1={y(tick)}
                                y2={y(tick)}
                                stroke="var(--grid)"
                            />
                            <text
                                x={PAD.left - 8}
                                y={y(tick) + 3}
                                textAnchor="end"
                                className={axisLabel}
                            >
                                {formatCompact(tick)}
                            </text>
                        </g>
                    ))}
                    {children({ innerWidth, innerHeight, y, setTooltip })}
                </svg>
            )}
            <ChartTooltip tooltip={tooltip} />
        </div>
    );
}

export function LineChart({
    labels,
    series,
    height = 190,
    formatTitle = (label) => label,
}: {
    labels: string[];
    series: { label: string; color: string; values: number[] }[];
    height?: number;
    formatTitle?: (label: string) => string;
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const count = labels.length;

    return (
        <ChartFrame height={height}>
            {({ innerWidth, innerHeight, y, setTooltip }) => {
                const x = (i: number) =>
                    PAD.left +
                    (count === 1
                        ? innerWidth / 2
                        : (i * innerWidth) / (count - 1));
                const path = (values: number[]) =>
                    values
                        .map(
                            (v, i) =>
                                `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`,
                        )
                        .join(' ');

                return (
                    <>
                        {series.map((s) => (
                            <path
                                key={s.label}
                                d={path(s.values)}
                                fill="none"
                                stroke={s.color}
                                strokeWidth={1.6}
                                strokeLinejoin="round"
                            />
                        ))}
                        {labels.map((label, i) => (
                            <text
                                key={label + i}
                                x={x(i)}
                                y={height - 6}
                                textAnchor="middle"
                                className={axisLabel}
                            >
                                {label}
                            </text>
                        ))}
                        {hovered !== null && (
                            <>
                                <line
                                    x1={x(hovered)}
                                    x2={x(hovered)}
                                    y1={PAD.top}
                                    y2={PAD.top + innerHeight}
                                    stroke="var(--muted-foreground)"
                                    strokeDasharray="2 3"
                                />
                                {series.map((s) => (
                                    <circle
                                        key={s.label}
                                        cx={x(hovered)}
                                        cy={y(s.values[hovered])}
                                        r={3.5}
                                        fill={s.color}
                                    />
                                ))}
                            </>
                        )}
                        <rect
                            x={PAD.left}
                            y={PAD.top}
                            width={innerWidth}
                            height={innerHeight}
                            fill="transparent"
                            onMouseMove={(event) => {
                                const bounds =
                                    event.currentTarget.getBoundingClientRect();
                                const step =
                                    innerWidth / Math.max(1, count - 1);
                                const index = Math.max(
                                    0,
                                    Math.min(
                                        count - 1,
                                        Math.round(
                                            (event.clientX - bounds.left) /
                                                step,
                                        ),
                                    ),
                                );
                                setHovered(index);
                                setTooltip({
                                    x: x(index),
                                    title: formatTitle(labels[index]),
                                    rows: series.map((s) => ({
                                        label: s.label,
                                        color: s.color,
                                        value: money(s.values[index]),
                                    })),
                                });
                            }}
                            onMouseLeave={() => {
                                setHovered(null);
                                setTooltip(null);
                            }}
                        />
                    </>
                );
            }}
        </ChartFrame>
    );
}

export function StackedBarChart({
    labels,
    stacks,
    parts,
    height = 170,
}: {
    labels: string[];
    stacks: number[][];
    parts: { label: string; color: string }[];
    height?: number;
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const count = labels.length;

    return (
        <ChartFrame height={height}>
            {({ innerWidth, innerHeight, y, setTooltip }) => {
                const slot = innerWidth / count;
                const barWidth = Math.min(20, slot * 0.45);

                return (
                    <>
                        {stacks.map((stack, i) => {
                            const cx = PAD.left + slot * i + slot / 2;
                            let accumulated = 0;

                            return (
                                <g
                                    key={labels[i] + i}
                                    style={{
                                        opacity: hovered === i ? 0.85 : 1,
                                    }}
                                >
                                    {stack.map((value, j) => {
                                        const y0 = y(accumulated);
                                        const y1 = y(accumulated + value);
                                        accumulated += value;

                                        return (
                                            <rect
                                                key={parts[j].label}
                                                x={cx - barWidth / 2}
                                                y={y1}
                                                width={barWidth}
                                                height={Math.max(
                                                    0,
                                                    y0 -
                                                        y1 -
                                                        (j < stack.length - 1
                                                            ? 1
                                                            : 0),
                                                )}
                                                fill={parts[j].color}
                                                rx={1}
                                            />
                                        );
                                    })}
                                    <text
                                        x={cx}
                                        y={height - 6}
                                        textAnchor="middle"
                                        className={axisLabel}
                                    >
                                        {labels[i]}
                                    </text>
                                    <rect
                                        x={PAD.left + slot * i}
                                        y={PAD.top}
                                        width={slot}
                                        height={innerHeight}
                                        fill="transparent"
                                        onMouseMove={() => {
                                            setHovered(i);
                                            setTooltip({
                                                x: cx,
                                                title: labels[i],
                                                rows: [
                                                    ...parts
                                                        .map((part, j) => ({
                                                            label: part.label,
                                                            color: part.color,
                                                            value: money(
                                                                stack[j],
                                                            ),
                                                        }))
                                                        .reverse(),
                                                    {
                                                        label: 'Total',
                                                        color: 'transparent',
                                                        value: money(
                                                            stack.reduce(
                                                                (a, b) => a + b,
                                                                0,
                                                            ),
                                                        ),
                                                    },
                                                ],
                                            });
                                        }}
                                        onMouseLeave={() => {
                                            setHovered(null);
                                            setTooltip(null);
                                        }}
                                    />
                                </g>
                            );
                        })}
                    </>
                );
            }}
        </ChartFrame>
    );
}

export function BarChart({
    labels,
    values,
    color,
    height = 196,
}: {
    labels: string[];
    values: number[];
    color: string;
    height?: number;
}) {
    const [hovered, setHovered] = useState<number | null>(null);
    const count = labels.length;

    return (
        <ChartFrame height={height}>
            {({ innerWidth, innerHeight, y, setTooltip }) => {
                const slot = innerWidth / count;
                const barWidth = Math.max(6, slot * 0.72);

                return (
                    <>
                        {values.map((value, i) => {
                            const cx = PAD.left + slot * i + slot / 2;

                            return (
                                <g key={labels[i] + i}>
                                    <rect
                                        x={cx - barWidth / 2}
                                        y={y(value)}
                                        width={barWidth}
                                        height={y(0) - y(value)}
                                        fill={color}
                                        rx={1.5}
                                        style={{
                                            opacity: hovered === i ? 0.75 : 1,
                                        }}
                                    />
                                    {i % 2 === 1 && (
                                        <text
                                            x={cx}
                                            y={height - 6}
                                            textAnchor="middle"
                                            className={axisLabel}
                                        >
                                            {labels[i]}
                                        </text>
                                    )}
                                    <rect
                                        x={PAD.left + slot * i}
                                        y={PAD.top}
                                        width={slot}
                                        height={innerHeight}
                                        fill="transparent"
                                        onMouseMove={() => {
                                            setHovered(i);
                                            setTooltip({
                                                x: cx,
                                                title: labels[i],
                                                rows: [
                                                    {
                                                        label: 'Collected',
                                                        color,
                                                        value: money(value),
                                                    },
                                                ],
                                            });
                                        }}
                                        onMouseLeave={() => {
                                            setHovered(null);
                                            setTooltip(null);
                                        }}
                                    />
                                </g>
                            );
                        })}
                    </>
                );
            }}
        </ChartFrame>
    );
}

export function DonutChart({
    items,
    centerValue,
    centerLabel,
    formatValue = (value) => String(value),
}: {
    items: { label: string; value: number; color: string }[];
    centerValue: string;
    centerLabel: string;
    formatValue?: (value: number) => string;
}) {
    const [active, setActive] = useState<number | null>(null);
    const total = items.reduce((acc, item) => acc + item.value, 0);
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    const visible = items.filter((item) => item.value).length;
    let offset = 0;

    return (
        <div className="flex h-full items-center gap-6">
            <div className="relative size-30 flex-none">
                <svg width={120} height={120}>
                    {items.map((item, i) => {
                        const length = total
                            ? (item.value / total) * circumference
                            : 0;
                        const gap = item.value && visible > 1 ? 2 : 0;
                        const circle = (
                            <circle
                                key={item.label}
                                cx={60}
                                cy={60}
                                r={radius}
                                fill="none"
                                stroke={item.color}
                                strokeWidth={14}
                                strokeDasharray={`${Math.max(0, length - gap)} ${circumference}`}
                                strokeDashoffset={-offset}
                                transform="rotate(-90 60 60)"
                                style={{
                                    transition: 'opacity .15s',
                                    opacity:
                                        active === null || active === i
                                            ? 1
                                            : 0.25,
                                }}
                            />
                        );
                        offset += length;

                        return circle;
                    })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <b className="text-base font-normal tabular-nums">
                        {centerValue}
                    </b>
                    <span className="text-[11px] text-text-secondary">
                        {centerLabel}
                    </span>
                </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 text-xs">
                {items.map((item, i) => (
                    <div
                        key={item.label}
                        className="flex cursor-default items-center gap-2.5"
                        style={{
                            opacity: active === null || active === i ? 1 : 0.4,
                        }}
                        onMouseEnter={() => setActive(i)}
                        onMouseLeave={() => setActive(null)}
                    >
                        <i
                            className="size-2.5 flex-none rounded-[3px]"
                            style={{ background: item.color }}
                        />
                        {item.label}
                        <span className="ml-auto tabular-nums">
                            {formatValue(item.value)}
                        </span>
                        <span className="w-8.5 text-right text-[11px] text-muted-foreground tabular-nums">
                            {total ? Math.round((item.value / total) * 100) : 0}
                            %
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function Sparkline({
    values,
    width = 64,
    height = 26,
}: {
    values: number[];
    width?: number;
    height?: number;
}) {
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min || 1;
    const points = values.map((v, i) => [
        (i * (width - 4)) / (values.length - 1) + 1,
        height - 3 - ((v - min) / range) * (height - 8),
    ]);
    const d = points
        .map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
        .join(' ');
    const last = points[points.length - 1];

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="flex-none"
        >
            <path
                d={d}
                fill="none"
                stroke="var(--chart-gray)"
                strokeWidth={1.5}
                strokeLinejoin="round"
            />
            <circle cx={last[0]} cy={last[1]} r={2.5} fill="var(--chart-1)" />
        </svg>
    );
}
