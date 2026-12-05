'use client';

import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { cn } from '@/lib/utils';

import { focusRing } from '@/lib/focus';

// `UI.switch`: 34×20 track, 16px thumb, green (success) when on.
function Switch({
    className,
    size = 'default',
    ...props
}: SwitchPrimitive.Root.Props & {
    size?: 'sm' | 'default';
}) {
    return (
        <SwitchPrimitive.Root
            data-slot="switch"
            data-size={size}
            className={cn(
                'peer group/switch relative inline-flex shrink-0 items-center rounded-full transition-colors after:absolute after:-inset-x-3 after:-inset-y-2 data-checked:bg-success data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[size=default]:h-5 data-[size=default]:w-8.5 data-[size=sm]:h-3.5 data-[size=sm]:w-6',
                focusRing,
                className,
            )}
            {...props}
        >
            <SwitchPrimitive.Thumb
                data-slot="switch-thumb"
                className="pointer-events-none block translate-x-0.5 rounded-full bg-card transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-2.5 group-data-[size=default]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-3"
            />
        </SwitchPrimitive.Root>
    );
}

export { Switch };
