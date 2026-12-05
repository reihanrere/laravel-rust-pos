import * as React from 'react';
import { TriangleAlertIcon } from 'lucide-react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FieldProps = {
    label?: React.ReactNode;
    required?: boolean;
    hint?: React.ReactNode;
    help?: React.ReactNode;
    error?: string;
    htmlFor?: string;
    className?: string;
    children: React.ReactElement<Record<string, unknown>>;
};

// `UI.field` / `UI.label` (frames 04.4, 04.5, 03.2): label with optional "*" and right-aligned hint, the control,
// then either an error line or help text. The control gets `id`, `aria-invalid` and `aria-describedby`.
export function Field({ label, required = false, hint, help, error, htmlFor, className, children }: FieldProps) {
    const generatedId = React.useId();
    const id = htmlFor ?? generatedId;
    const messageId = `${id}-message`;
    const hasMessage = Boolean(error || help);

    const control = React.cloneElement(children, {
        id,
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby': hasMessage ? messageId : children.props['aria-describedby'],
    });

    return (
        <div data-slot="field" className={cn('flex w-full flex-col gap-1.5', className)}>
            {(label || hint) && (
                <div className="flex items-center justify-between gap-1.5">
                    {label && (
                        <Label htmlFor={id}>
                            {label}
                            {required && <span className="text-primary">*</span>}
                        </Label>
                    )}
                    {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
                </div>
            )}
            {control}
            {error ? (
                <p id={messageId} className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
                    <TriangleAlertIcon className="size-3.5 shrink-0" />
                    {error}
                </p>
            ) : (
                help && (
                    <p id={messageId} className="text-xs text-muted-foreground">
                        {help}
                    </p>
                )
            )}
        </div>
    );
}
