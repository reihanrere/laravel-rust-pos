import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from '@/lib/utils';

// `UI.field` in personal-docs/design/generator/ui.py: 38px tall (56px "big"), 1px stroke that becomes
// 2px primary on focus and 2px destructive on error. The extra pixel is an inset ring so nothing shifts.
const inputBase =
    'w-full min-w-0 rounded-lg border border-input bg-card px-3 text-foreground transition-colors outline-none placeholder:text-faint-foreground focus-visible:border-primary focus-visible:inset-ring-1 focus-visible:inset-ring-primary disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-faint-foreground aria-invalid:border-destructive aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground';

const inputSizes = {
    md: 'h-9.5 text-sm',
    lg: 'h-14 font-mono text-money font-semibold tabular-nums',
};

function Input({
    className,
    type,
    size = 'md',
    ...props
}: Omit<React.ComponentProps<'input'>, 'size'> & { size?: keyof typeof inputSizes }) {
    return (
        <InputPrimitive
            type={type}
            data-slot="input"
            data-size={size}
            className={cn(inputBase, inputSizes[size], className)}
            {...props}
        />
    );
}

export { Input };
