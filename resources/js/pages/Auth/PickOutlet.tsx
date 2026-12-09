import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, LogOut, Store } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';

interface Props {
    user: { name: string };
    memberships: {
        id: string;
        role: 'owner' | 'cashier' | 'kitchen';
        outlet: { id: string; name: string };
    }[];
}

export default function PickOutlet({ user, memberships }: Props) {
    const roleLabels = { owner: 'Owner', cashier: 'Kasir', kitchen: 'Dapur' };

    return (
        <>
            <Head title="Pilih outlet" />
            <div className="flex flex-col gap-1.5">
                <h1 className="text-display font-bold">Pilih outlet</h1>
                <p className="text-ui text-muted-foreground">
                    {user.name} punya akses ke {memberships.length} outlet. Pilihan bisa diganti dari sidebar.
                </p>
            </div>
            {memberships.map((membership) => (
                <Link
                    href={`/outlets/${membership.outlet.id}/menu-items`}
                    key={membership.id}
                    className={cn(
                        'flex items-center gap-3.5 rounded-xl bg-card p-4 text-left transition-colors hover:bg-muted/40',
                        'inset-ring-1 inset-ring-border hover:inset-ring-2 hover:inset-ring-primary',
                        focusRing,
                    )}
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                        <Store className="size-5 text-subtle-foreground" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex items-center gap-2">
                            <span className="text-base font-bold">{membership.outlet.name}</span>
                            <Badge tone="muted">{roleLabels[membership.role]}</Badge>
                        </span>
                    </span>
                    <ChevronRight className="size-4.5 text-faint-foreground" />
                </Link>
            ))}
            <button
                onClick={() => router.post('/logout')}
                type="button"
                className={cn(
                    'flex items-center gap-1.5 self-start rounded-xs text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground hover:underline',
                    focusRing,
                )}
            >
                <LogOut className="size-3.5" />
                Bukan {user.name}? Keluar
            </button>
        </>
    );
}

PickOutlet.layout = { width: 'wide' };
