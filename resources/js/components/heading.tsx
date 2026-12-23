export default function Heading({
    title,
    description,
    variant = 'default',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
}) {
    return (
        <header className={variant === 'small' ? '' : 'mb-5 space-y-1'}>
            <h2
                className={
                    variant === 'small'
                        ? 'mb-0.5 text-[13px] font-medium'
                        : 'text-[15px] font-[440]'
                }
            >
                {title}
            </h2>
            {description && (
                <p className="text-[11px] leading-5 text-muted-foreground">
                    {description}
                </p>
            )}
        </header>
    );
}
