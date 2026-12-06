import { MinusIcon, PlusIcon } from 'lucide-react';

import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

const stepButton = cn(
    'flex size-7.5 items-center justify-center text-subtle-foreground transition-colors hover:bg-muted',
    focusRing,
);

// `stepper` in p_kasir.py (frame 01.1): "− 2 +", 30px tall, 1px stroke, 6px radius.
// The parent owns the value, so the cart decides what decrementing the last portion means.
export function QuantityStepper({
    value,
    label,
    onDecrement,
    onIncrement,
    className,
}: {
    value: number;
    label: string;
    onDecrement: () => void;
    onIncrement: () => void;
    className?: string;
}) {
    return (
        <div
            data-slot="quantity-stepper"
            className={cn('flex h-7.5 shrink-0 items-center rounded-lg border border-input bg-card', className)}
        >
            <button
                type="button"
                aria-label={`Kurangi ${label}`}
                onClick={onDecrement}
                className={cn(stepButton, 'rounded-l-md')}
            >
                <MinusIcon className="size-3.5" />
            </button>
            <span className="min-w-7.5 text-center font-mono text-sm font-semibold tabular-nums">{value}</span>
            <button
                type="button"
                aria-label={`Tambah ${label}`}
                onClick={onIncrement}
                className={cn(stepButton, 'rounded-r-md')}
            >
                <PlusIcon className="size-3.5" />
            </button>
        </div>
    );
}
