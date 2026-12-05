import * as React from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { formatThousands, parseRupiah } from '@/lib/money';
import { cn } from '@/lib/utils';

type MoneyInputProps = Omit<
    React.ComponentProps<'input'>,
    'value' | 'defaultValue' | 'onChange' | 'size' | 'type' | 'inputMode'
> & {
    value?: number | null;
    defaultValue?: number | null;
    onValueChange?: (value: number | null) => void;
    size?: 'md' | 'lg';
};

// "Rp" prefixed amount field (`UI.field(prefix="Rp", mono=True)`, frames 04.4, 03.4, 01.4).
// Shows "28.000" while typing and submits the plain integer through a hidden input named `name`.
export function MoneyInput({
    name,
    value,
    defaultValue = null,
    onValueChange,
    size = 'md',
    className,
    ...props
}: MoneyInputProps) {
    const [inner, setInner] = React.useState<number | null>(defaultValue);
    const current = value === undefined ? inner : value;

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        const next = parseRupiah(event.target.value);
        setInner(next);
        onValueChange?.(next);
    }

    return (
        <InputGroup size={size} className={className}>
            <InputGroupAddon>Rp</InputGroupAddon>
            <InputGroupInput
                {...props}
                size={size}
                inputMode="numeric"
                autoComplete="off"
                className={cn('font-mono tabular-nums', size === 'lg' && 'font-semibold')}
                value={current === null ? '' : formatThousands(current)}
                onChange={handleChange}
            />
            {name && <input type="hidden" name={name} value={current ?? ''} />}
        </InputGroup>
    );
}
