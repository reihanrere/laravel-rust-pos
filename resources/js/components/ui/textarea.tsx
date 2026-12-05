import * as React from 'react';
import { cn } from '@/lib/utils';

// `UI.field(multiline=True)`: 88px tall, 10px top padding.
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                'flex field-sizing-content min-h-22 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground transition-colors outline-none placeholder:text-faint-foreground focus-visible:border-primary focus-visible:inset-ring-1 focus-visible:inset-ring-primary disabled:cursor-not-allowed disabled:bg-muted disabled:text-faint-foreground aria-invalid:border-destructive aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive',
                className,
            )}
            {...props}
        />
    );
}

export { Textarea };
