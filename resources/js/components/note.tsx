import type * as React from 'react';
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

const tones = {
    info: { className: 'bg-info-muted text-info', icon: InfoIcon },
    accent: { className: 'bg-primary-muted text-primary', icon: InfoIcon },
    ok: { className: 'bg-success-muted text-success', icon: CircleCheckIcon },
    warn: { className: 'bg-warning-muted text-warning', icon: TriangleAlertIcon },
    bad: { className: 'bg-destructive-muted text-destructive', icon: TriangleAlertIcon },
};

// `UI.note` (frames 03.2, 07.5, 01.3): tinted callout, 16px icon, optional bold title, 13px body.
export function Note({
    tone = 'info',
    title,
    icon,
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & { tone?: keyof typeof tones; title?: React.ReactNode; icon?: React.ReactNode }) {
    const Icon = tones[tone].icon;

    return (
        <div
            data-slot="note"
            role={tone === 'bad' ? 'alert' : 'note'}
            className={cn('flex items-start gap-2.5 rounded-lg px-3 py-2.5', tones[tone].className, className)}
            {...props}
        >
            <span className="mt-px flex size-4 shrink-0 items-center [&_svg]:size-4">{icon ?? <Icon />}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-label">
                {title && <p className="font-bold">{title}</p>}
                <div className="leading-[1.45] font-medium">{children}</div>
            </div>
        </div>
    );
}
