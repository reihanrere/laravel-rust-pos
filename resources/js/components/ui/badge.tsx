import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

import { focusRing } from '@/lib/focus';

// Tones follow `TONES` / `UI.badge` in personal-docs/design/generator/ui.py.
// The shadcn names (default, secondary, destructive, outline, ghost, link) stay as aliases.
const badgeVariants = cva(
    [
        'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-sm px-2 py-0.75 text-xs leading-4 font-semibold whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3!',
        focusRing,
    ],
    {
        variants: {
            variant: {
                ok: 'bg-success-muted text-success',
                warn: 'bg-warning-muted text-warning',
                bad: 'bg-destructive-muted text-destructive',
                info: 'bg-info-muted text-info',
                accent: 'bg-primary-muted text-primary',
                muted: 'bg-muted text-subtle-foreground',
                ink: 'bg-foreground text-card',
                default: 'bg-primary-muted text-primary',
                secondary: 'bg-muted text-subtle-foreground',
                destructive: 'bg-destructive-muted text-destructive',
                outline: 'border border-border text-foreground',
                ghost: 'text-subtle-foreground',
                link: 'text-primary-strong underline-offset-4 hover:underline',
            },
            mono: {
                true: 'font-mono tabular-nums',
            },
        },
        defaultVariants: {
            variant: 'muted',
        },
    },
);

type BadgeTone = 'ok' | 'warn' | 'bad' | 'info' | 'accent' | 'muted' | 'ink';

function Badge({
    className,
    variant,
    tone,
    dot = false,
    mono = false,
    render,
    children,
    ...props
}: useRender.ComponentProps<'span'> &
    VariantProps<typeof badgeVariants> & {
        tone?: BadgeTone;
        dot?: boolean;
    }) {
    const resolved = tone ?? variant ?? 'muted';

    return useRender({
        defaultTagName: 'span',
        props: mergeProps<'span'>(
            {
                className: cn(badgeVariants({ variant: resolved, mono }), className),
                children: (
                    <>
                        {dot && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
                        {children}
                    </>
                ),
            },
            props,
        ),
        render,
        state: {
            slot: 'badge',
            variant: resolved,
        },
    });
}

export { Badge, badgeVariants, type BadgeTone };
