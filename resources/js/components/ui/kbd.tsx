import { cn } from '@/lib/utils';

// `UI.kbd` in personal-docs/design/generator/ui.py: 1px stroke, 3px radius, 11px mono.
function Kbd({ className, inverse = false, ...props }: React.ComponentProps<'kbd'> & { inverse?: boolean }) {
    return (
        <kbd
            data-slot="kbd"
            className={cn(
                "pointer-events-none inline-flex w-fit items-center justify-center gap-1 rounded-xs border px-1.25 py-px font-mono text-caption font-medium select-none [&_svg:not([class*='size-'])]:size-3",
                inverse ? 'border-muted-foreground text-faint-foreground' : 'border-input text-muted-foreground',
                className,
            )}
            {...props}
        />
    );
}

function KbdGroup({ className, ...props }: React.ComponentProps<'div'>) {
    return <kbd data-slot="kbd-group" className={cn('inline-flex items-center gap-1', className)} {...props} />;
}

export { Kbd, KbdGroup };
