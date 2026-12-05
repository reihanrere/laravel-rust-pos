import { Head } from '@inertiajs/react';
import { ChevronRight, LogOut, Store } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import AuthLayout from '@/layouts/auth-layout';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

const outlets = [
    { name: 'Cabang Dago', role: 'Kasir', status: 'Shift #12 buka sejak 08:02', open: true },
    { name: 'Cabang Kemang', role: 'Kasir', status: 'Belum ada shift hari ini', open: false },
];

// Replica of frame 03.3: shown after login when the user belongs to more than one outlet.
export default function PickOutlet() {
    return (
        <>
            <Head title="Pilih outlet" />
            <div className="flex flex-col gap-1.5">
                <h1 className="text-display font-bold">Pilih outlet</h1>
                <p className="text-ui text-muted-foreground">
                    Rani punya akses ke 2 outlet. Pilihan bisa diganti dari sidebar.
                </p>
            </div>
            {outlets.map((outlet, index) => (
                <button
                    key={outlet.name}
                    type="button"
                    className={cn(
                        'flex items-center gap-3.5 rounded-xl bg-card p-4 text-left transition-colors hover:bg-muted/40',
                        index === 0 ? 'inset-ring-2 inset-ring-primary' : 'inset-ring-1 inset-ring-border',
                        focusRing,
                    )}
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                        <Store className="size-5 text-subtle-foreground" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex items-center gap-2">
                            <span className="text-base font-bold">{outlet.name}</span>
                            <Badge tone="muted">{outlet.role}</Badge>
                        </span>
                        <span className="flex items-center gap-1.5 text-label font-medium text-muted-foreground">
                            <span
                                aria-hidden
                                className={cn(
                                    'size-1.75 rounded-full',
                                    outlet.open ? 'bg-success' : 'bg-faint-foreground',
                                )}
                            />
                            {outlet.status}
                        </span>
                    </span>
                    <ChevronRight
                        className={cn('size-4.5', index === 0 ? 'text-subtle-foreground' : 'text-faint-foreground')}
                    />
                </button>
            ))}
            <button
                type="button"
                className={cn(
                    'flex items-center gap-1.5 self-start rounded-xs text-sm font-semibold text-muted-foreground',
                    focusRing,
                )}
            >
                <LogOut className="size-3.5" />
                Bukan Rani? Keluar
            </button>
        </>
    );
}

PickOutlet.layout = [AuthLayout, { width: 'wide' }];
