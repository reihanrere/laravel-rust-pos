import type { ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowRightIcon, LockIcon } from 'lucide-react';

import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/ui/button';
import { formatShortDate, formatTime, useClock } from '@/hooks/use-clock';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';
import type { Outlet, Shift } from '@/types';

// Full-screen POS (`pos_topbar` in p_kasir.py, frames 01.1, 01.3): a 56px ink bar over the page, which owns
// the rest of the viewport. Designed at 1440 but must fit a 1024px tablet: below `xl` the date, the
// "· sejak 08:02" part of the shift chip and the Back-office label are hidden. On phones (below `sm`) the bar
// also drops the outlet name, the clock and the cashier's name, so it never scrolls sideways.
export default function PosLayout({ children, title = 'Kasir' }: { children: ReactNode; title?: string }) {
    // The URL names the outlet on the POS and history pages; a receipt URL does not, so it comes from the order.
    // Both win over `activeOutlet`, which falls back to the user's first outlet.
    const { activeOutlet, shift, outlet, order } = usePage<{
        outlet?: Outlet;
        order?: { outlet_id: string; outlet: { name: string } };
    }>().props;
    const outletId = outlet?.id ?? order?.outlet_id ?? activeOutlet?.id;
    const outletName = (outlet ?? order?.outlet ?? activeOutlet)?.name;
    const now = useClock();

    return (
        <div className="flex h-svh flex-col bg-background text-foreground print:block print:h-auto">
            <header className="flex h-14 shrink-0 items-center justify-between gap-2 bg-inverse px-3 text-inverse-foreground sm:gap-4 sm:px-5 print:hidden">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <BrandMark tone="inverse" />
                    <span className="text-ui font-bold">{title}</span>
                    {outletName && (
                        <span className="truncate text-sm font-medium text-inverse-muted max-sm:hidden">
                            {outletName}
                        </span>
                    )}
                </div>
                {shift && <ShiftChip shift={shift} />}
                <div className="flex shrink-0 items-center gap-3.5">
                    {now && (
                        <>
                            <span className="text-label font-medium text-inverse-muted max-xl:hidden">
                                {formatShortDate(now)}
                            </span>
                            <time className="font-mono text-ui font-semibold tabular-nums max-sm:hidden">
                                {formatTime(now)}
                            </time>
                        </>
                    )}
                    <Link
                        href={outletId ? `/outlets/${outletId}/orders` : '/outlets'}
                        aria-label="Back-office"
                        className={cn(
                            'flex h-8 items-center gap-1.5 rounded-lg px-3 text-label font-semibold inset-ring-1 inset-ring-inverse-border-strong hover:bg-inverse-raised max-xl:px-2',
                            focusRing,
                            'focus-visible:ring-offset-inverse',
                        )}
                    >
                        <span className="max-xl:hidden">Back-office</span>
                        <ArrowRightIcon className="size-3.5" />
                    </Link>
                </div>
            </header>
            <main className="flex min-h-0 flex-1 flex-col print:block">{children}</main>
        </div>
    );
}

function ShiftChip({ shift }: { shift: Shift | null }) {
    return (
        <div className="flex h-8 min-w-0 items-center gap-2 rounded-full bg-inverse-raised px-3 text-label">
            <span
                aria-hidden
                className={cn('size-2 rounded-full', shift ? 'bg-inverse-success' : 'bg-inverse-warning')}
            />
            {shift ? (
                <>
                    <span className="font-mono font-semibold tabular-nums">Shift #{shift.number}</span>
                    <span className="text-inverse-muted max-sm:hidden">
                        {shift.cashier}
                        <span className="max-xl:hidden"> · sejak {shift.openedAt}</span>
                    </span>
                </>
            ) : (
                <span className="truncate font-semibold text-inverse-warning-foreground">Belum ada shift</span>
            )}
        </div>
    );
}

// Under the POS bar while no shift is open (frame 01.3): the menu stays browsable, payment is locked.
export function NoShiftBanner({ onOpenShift }: { onOpenShift?: () => void }) {
    return (
        <div className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-warning-border bg-warning-muted px-3 text-sm text-warning sm:px-5">
            <p className="flex min-w-0 items-center gap-2.5">
                <LockIcon className="size-4.5 shrink-0" />
                <span className="shrink-0 font-bold">Shift belum dibuka.</span>
                <span className="truncate font-medium">
                    Menu bisa dilihat, tapi pembayaran terkunci sampai shift dibuka dengan kas awal.
                </span>
            </p>
            <Button variant="dark" size="sm" onClick={onOpenShift}>
                Buka shift
            </Button>
        </div>
    );
}
