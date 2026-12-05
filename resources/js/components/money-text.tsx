import type * as React from 'react';

import { formatRupiah } from '@/lib/money';
import { cn } from '@/lib/utils';

// Every amount on screen: mono, tabular figures, formatted like the design ("Rp28.000").
export function MoneyText({
    value,
    prefix = true,
    sign = false,
    className,
    ...props
}: Omit<React.ComponentProps<'span'>, 'children' | 'prefix'> & { value: number; prefix?: boolean; sign?: boolean }) {
    return (
        <span data-slot="money" className={cn('font-mono tabular-nums', className)} {...props}>
            {formatRupiah(value, { prefix, sign })}
        </span>
    );
}
