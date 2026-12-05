import type { ReactNode } from 'react';
import { usePage } from '@inertiajs/react';

import { BrandMark } from '@/components/brand-mark';
import { formatLongDate, formatTime, useClock } from '@/hooks/use-clock';
import { cn } from '@/lib/utils';

// Shown in the login panel footer; bump it with each release.
const release = 'v0.2 · Sepeda';

// Login and outlet picker (`auth_frame` in p_shift.py, frames 03.1–03.3): a 560px ink panel with the
// clock, and the form centred on the right in a 380px column (440px with `width: 'wide'`, for the outlet
// picker). The panel is hidden below `lg`.
export default function AuthLayout({
    children,
    width = 'default',
}: {
    children: ReactNode;
    width?: 'default' | 'wide';
}) {
    const { activeOutlet } = usePage().props;
    const now = useClock();

    return (
        <div className="grid min-h-svh bg-background text-foreground lg:grid-cols-[560px_1fr]">
            <aside className="flex flex-col justify-between bg-inverse p-12 text-inverse-foreground max-lg:hidden">
                <div className="flex items-center gap-2.5">
                    <BrandMark size={30} tone="inverse" />
                    <span className="text-[1.0625rem] leading-6 font-bold">Restaurant POS</span>
                </div>
                <div className="flex flex-col gap-1.5">
                    <time className="font-mono text-clock font-medium tabular-nums">{now ? formatTime(now) : ' '}</time>
                    <span className="text-lg font-medium text-inverse-muted">{now ? formatLongDate(now) : ' '}</span>
                </div>
                <div className="flex items-center justify-between border-t border-inverse-border pt-2.5 text-label font-medium text-inverse-faint">
                    <span>Perangkat kasir{activeOutlet && ` · ${activeOutlet.name}`}</span>
                    <span className="font-mono">{release}</span>
                </div>
            </aside>
            <main className="flex items-center justify-center px-4 py-8 sm:p-8">
                <div className={cn('flex w-full flex-col gap-4.5', width === 'wide' ? 'max-w-110' : 'max-w-95')}>
                    <div className="flex items-center gap-2 lg:hidden">
                        <BrandMark />
                        <span className="text-ui font-bold">Restaurant POS</span>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}
