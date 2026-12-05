import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

import { focusRing } from '@/lib/focus';

const primary = 'bg-primary text-primary-foreground hover:bg-primary-strong';
const secondary = 'border-input bg-card text-foreground hover:bg-muted aria-expanded:bg-muted';
const danger = 'bg-destructive text-card hover:bg-destructive/90';
const filledDisabled = 'disabled:border-transparent disabled:bg-muted disabled:text-faint-foreground';
const bareDisabled = 'disabled:bg-transparent disabled:text-faint-foreground';

// Sizes and kinds follow `UI.button` in personal-docs/design/generator/ui.py.
// The shadcn names (default, outline, destructive, xs, icon…) stay as aliases so generated components keep working.
const buttonVariants = cva(
    [
        "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-colors select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        focusRing,
    ],
    {
        variants: {
            variant: {
                primary: [primary, filledDisabled],
                secondary: [secondary, filledDisabled],
                ghost: [
                    'text-subtle-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted',
                    bareDisabled,
                ],
                danger: [danger, filledDisabled],
                'danger-ghost': ['text-destructive hover:bg-destructive-muted', bareDisabled],
                dark: ['bg-foreground text-card hover:bg-foreground/85', filledDisabled],
                link: ['h-auto px-0 text-primary-strong underline-offset-4 hover:underline', bareDisabled],
                default: [primary, filledDisabled],
                outline: [secondary, filledDisabled],
                destructive: [danger, filledDisabled],
            },
            size: {
                sm: 'h-7.5 px-2.5 text-label',
                md: 'h-9.5 px-3.5 text-sm',
                lg: 'h-12 px-4.5 text-base',
                'icon-sm': 'size-7.5',
                'icon-md': 'size-9.5',
                'icon-lg': 'size-12',
                default: 'h-9.5 px-3.5 text-sm',
                xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
                icon: 'size-9.5',
                'icon-xs': "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    },
);

function Button({
    className,
    variant = 'primary',
    size = 'md',
    ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
    return (
        <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
    );
}

export { Button, buttonVariants };
