'use client';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

import { focusRing } from '@/lib/focus';

function Tabs({ className, orientation = 'horizontal', ...props }: TabsPrimitive.Root.Props) {
    return (
        <TabsPrimitive.Root
            data-slot="tabs"
            data-orientation={orientation}
            className={cn('group/tabs flex gap-2 data-horizontal:flex-col', className)}
            {...props}
        />
    );
}

// `segmented` is `UI.seg` (3px padded track, 7px radius); `line` is `UI.tabs_line` (2px accent underline).
// `default` stays as an alias of `segmented` for generated shadcn code.
const tabsListVariants = cva('group/tabs-list text-muted-foreground', {
    variants: {
        variant: {
            segmented: 'inline-flex w-fit items-center gap-0.5 rounded-[calc(var(--radius-lg)+1px)] bg-muted p-0.75',
            default: 'inline-flex w-fit items-center gap-0.5 rounded-[calc(var(--radius-lg)+1px)] bg-muted p-0.75',
            line: 'flex w-full items-end gap-6 border-b border-border',
        },
    },
    defaultVariants: {
        variant: 'segmented',
    },
});

function TabsList({
    className,
    variant = 'segmented',
    ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
    return (
        <TabsPrimitive.List
            data-slot="tabs-list"
            data-variant={variant === 'line' ? 'line' : 'segmented'}
            className={cn(tabsListVariants({ variant }), className)}
            {...props}
        />
    );
}

function TabsTrigger({ className, count, children, ...props }: TabsPrimitive.Tab.Props & { count?: number }) {
    return (
        <TabsPrimitive.Tab
            data-slot="tabs-trigger"
            className={cn(
                "relative inline-flex items-center justify-center gap-1.5 font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-active:font-semibold data-active:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                'group-data-[variant=segmented]/tabs-list:h-7.5 group-data-[variant=segmented]/tabs-list:rounded-md group-data-[variant=segmented]/tabs-list:border group-data-[variant=segmented]/tabs-list:border-transparent group-data-[variant=segmented]/tabs-list:px-3 group-data-[variant=segmented]/tabs-list:text-label group-data-[variant=segmented]/tabs-list:data-active:border-border group-data-[variant=segmented]/tabs-list:data-active:bg-card',
                'group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:border-transparent group-data-[variant=line]/tabs-list:pb-2.5 group-data-[variant=line]/tabs-list:text-sm group-data-[variant=line]/tabs-list:data-active:border-primary',
                focusRing,
                className,
            )}
            {...props}
        >
            {children}
            {count !== undefined && (
                <span
                    data-slot="tabs-count"
                    className="font-mono text-xs font-medium text-muted-foreground tabular-nums group-data-[variant=line]/tabs-list:rounded-sm group-data-[variant=line]/tabs-list:bg-muted group-data-[variant=line]/tabs-list:px-2 group-data-[variant=line]/tabs-list:py-0.75 group-data-[variant=line]/tabs-list:leading-4 group-data-[variant=line]/tabs-list:font-semibold group-data-[variant=line]/tabs-list:text-subtle-foreground group-data-[variant=line]/tabs-list:in-data-active:bg-primary-muted group-data-[variant=line]/tabs-list:in-data-active:text-primary"
                >
                    {count}
                </span>
            )}
        </TabsPrimitive.Tab>
    );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
    return (
        <TabsPrimitive.Panel
            data-slot="tabs-content"
            className={cn('flex-1 text-sm outline-none', className)}
            {...props}
        />
    );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
