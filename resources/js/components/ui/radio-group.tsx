import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { cn } from '@/lib/utils';

import { focusRing } from '@/lib/focus';

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
    return <RadioGroupPrimitive data-slot="radio-group" className={cn('grid w-full gap-2', className)} {...props} />;
}

// `UI.radio`: 16px ring, 1.5px stroke; selected becomes a 5px accent stroke around the surface.
function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
    return (
        <RadioPrimitive.Root
            data-slot="radio-group-item"
            className={cn(
                'peer relative flex aspect-square size-4 shrink-0 rounded-full border-[1.5px] border-input bg-card transition-[border] after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-checked:border-[5px] data-checked:border-primary',
                focusRing,
                className,
            )}
            {...props}
        />
    );
}

export { RadioGroup, RadioGroupItem };
