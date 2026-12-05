import { cn } from '@/lib/utils';

// The "R" square used in the sidebar (26px), POS and kitchen top bars, and the login panel (30px).
// `ink` sits on light surfaces, `inverse` on the dark POS/login bar, `kitchen` on the `.dark` kitchen bar.
export function BrandMark({
    size = 26,
    tone = 'ink',
    className,
}: {
    size?: 26 | 30;
    tone?: 'ink' | 'inverse' | 'kitchen';
    className?: string;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                'flex shrink-0 items-center justify-center font-mono font-bold',
                size === 30 ? 'size-7.5 rounded-lg text-base' : 'size-6.5 rounded-md text-sm',
                {
                    ink: 'bg-foreground text-inverse-accent',
                    inverse: 'bg-inverse-border text-inverse-accent',
                    kitchen: 'bg-accent text-primary',
                }[tone],
                className,
            )}
        >
            R
        </span>
    );
}
