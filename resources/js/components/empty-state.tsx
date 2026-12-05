import type * as React from 'react';
import { SearchIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

// `UI.empty` (frames 04.3, 02.3, 08.3): bordered surface, 48px glyph, 16px title, 14px body capped at 380px.
export function EmptyState({
    title,
    description,
    icon,
    action,
    className,
    ...props
}: Omit<React.ComponentProps<'div'>, 'title'> & {
    title: React.ReactNode;
    description?: React.ReactNode;
    icon?: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <div
            data-slot="empty-state"
            className={cn(
                'flex min-h-80 flex-col items-center justify-center gap-2.5 rounded-xl border border-border bg-card p-6 text-center',
                className,
            )}
            {...props}
        >
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-5">
                {icon ?? <SearchIcon />}
            </span>
            <p className="text-base font-bold">{title}</p>
            {description && <p className="max-w-95 text-sm leading-normal text-muted-foreground">{description}</p>}
            {action && <div className="mt-1.5 flex gap-2">{action}</div>}
        </div>
    );
}
