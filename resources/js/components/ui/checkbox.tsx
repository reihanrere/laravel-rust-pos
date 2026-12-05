import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { cn } from '@/lib/utils';
import { CheckIcon, MinusIcon } from 'lucide-react';

import { focusRing } from '@/lib/focus';

// `UI.checkbox`: 16px, 4px radius, 1.5px stroke; checked fills with ink (not the accent).
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
    return (
        <CheckboxPrimitive.Root
            data-slot="checkbox"
            className={cn(
                'peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-input bg-card text-card transition-colors after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-checked:border-foreground data-checked:bg-foreground data-indeterminate:border-foreground data-indeterminate:bg-foreground',
                focusRing,
                className,
            )}
            {...props}
        >
            <CheckboxPrimitive.Indicator
                data-slot="checkbox-indicator"
                className="grid place-content-center text-current transition-none [&>svg]:size-3"
            >
                <CheckIcon strokeWidth={3} className="in-data-indeterminate:hidden" />
                <MinusIcon strokeWidth={3} className="hidden in-data-indeterminate:block" />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );
}

export { Checkbox };
