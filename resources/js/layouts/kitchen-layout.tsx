import { useLayoutEffect, type ReactNode } from 'react';
import { usePage } from '@inertiajs/react';

import { BrandMark } from '@/components/brand-mark';
import { formatTime, useClock } from '@/hooks/use-clock';
import { cn } from '@/lib/utils';

export interface KitchenStats {
    queued: number;
    cooking: number;
    ready: number;
    /** "9:40", minutes:seconds from order to ready. */
    averageReady?: string;
}

// Kitchen display (`kds` in p_dapur.py, frames 06.1, 06.2): dark theme, a 60px bar with the board counts.
// `.dark` goes on <html>, not on this wrapper, so portalled dialogs and toasts turn dark too; it comes off
// when the layout unmounts. The counts come from the page's optional `kitchenStats` prop. Fits 1024px:
// below `xl` the average ready time is hidden; on phones the outlet name and the count labels go too.
export default function KitchenLayout({
    children,
    kitchenStats,
}: {
    children: ReactNode;
    kitchenStats?: KitchenStats;
}) {
    const { activeOutlet } = usePage().props;
    const now = useClock();

    useLayoutEffect(() => {
        document.documentElement.classList.add('dark');

        return () => document.documentElement.classList.remove('dark');
    }, []);

    return (
        <div className="flex h-svh flex-col bg-background text-foreground">
            <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-border px-3 sm:gap-4 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                    <BrandMark tone="kitchen" />
                    <span className="text-base font-bold">Dapur</span>
                    {activeOutlet && (
                        <span className="truncate text-sm font-medium text-muted-foreground max-sm:hidden">
                            {activeOutlet.name}
                        </span>
                    )}
                </div>
                {kitchenStats && (
                    <dl className="flex items-center gap-3 text-sm sm:gap-5">
                        <Stat label="Antre" value={kitchenStats.queued} dot="bg-primary" />
                        <Stat label="Dikerjakan" value={kitchenStats.cooking} dot="bg-warning" />
                        <Stat label="Siap" value={kitchenStats.ready} dot="bg-success" />
                    </dl>
                )}
                <div className="flex items-center gap-3.5 font-mono tabular-nums">
                    {kitchenStats?.averageReady && (
                        <span className="text-label font-medium text-muted-foreground max-xl:hidden">
                            Rata-rata siap {kitchenStats.averageReady}
                        </span>
                    )}
                    {now && <time className="text-lg font-bold">{formatTime(now)}</time>}
                </div>
            </header>
            <main className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-4">{children}</main>
        </div>
    );
}

function Stat({ label, value, dot }: { label: string; value: number; dot: string }) {
    return (
        <div className="flex items-center gap-1.5">
            <span aria-hidden className={cn('size-2 rounded-full', dot)} />
            <dt className="font-medium text-muted-foreground max-sm:sr-only">{label}</dt>
            <dd className="font-mono font-bold tabular-nums">{value}</dd>
        </div>
    );
}
