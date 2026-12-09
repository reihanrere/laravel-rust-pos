import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDownIcon, LogOutIcon, MenuIcon, StoreIcon } from 'lucide-react';

import { BrandMark } from '@/components/brand-mark';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Kbd } from '@/components/ui/kbd';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

export type NavId =
    | 'pos'
    | 'kitchen'
    | 'orders'
    | 'shifts'
    | 'menu'
    | 'recipes'
    | 'stock'
    | 'daily-summary'
    | 'reports'
    | 'audit-log'
    | 'outlets';

interface NavItem {
    id: NavId;
    label: string;
    href: string;
    shortcut?: string;
}

// `UI.NAV` in personal-docs/design/generator/ui.py. The hrefs are the paths the feature pages will take.
const navigation: { group: string; items: NavItem[] }[] = [
    {
        group: 'Operasional',
        items: [
            { id: 'pos', label: 'Kasir', href: '/pos', shortcut: 'F1' },
            { id: 'kitchen', label: 'Dapur', href: '/kitchen' },
            { id: 'orders', label: 'Riwayat transaksi', href: '/orders' },
            { id: 'shifts', label: 'Shift', href: '/shifts' },
        ],
    },
    {
        group: 'Katalog',
        items: [
            { id: 'menu', label: 'Menu', href: '/menu' },
            { id: 'recipes', label: 'Resep', href: '/recipes' },
            { id: 'stock', label: 'Bahan & stok', href: '/stock' },
        ],
    },
    {
        group: 'Laporan',
        items: [
            { id: 'daily-summary', label: 'Ringkasan harian', href: '/daily-summary' },
            { id: 'reports', label: 'Laporan outlet', href: '/reports' },
            { id: 'audit-log', label: 'Audit log', href: '/audit-log' },
        ],
    },
    { group: 'Pengaturan', items: [{ id: 'outlets', label: 'Outlet & staf', href: '/outlets' }] },
];

// Owners see everything; frame 03.5 shows the cashier's three items. The kitchen role only has its board.
const allowedFor: Record<Role, NavId[] | null> = {
    owner: null,
    cashier: ['pos', 'orders', 'shifts'],
    kitchen: ['kitchen'],
};

const roleLabels: Record<Role, string> = { owner: 'Owner', cashier: 'Kasir', kitchen: 'Dapur' };

// `UI.sidebar` (frames 04.1 owner, 03.5 cashier): 236px, brand + outlet switcher, grouped nav, user footer.
// Shown from `lg` (1024px) up; below that `AppTopbar` opens the same content in a drawer.
export function AppSidebar({ active }: { active?: NavId }) {
    return (
        <aside className="sticky top-0 flex h-svh w-59 shrink-0 flex-col border-r border-border bg-sidebar max-lg:hidden">
            <SidebarContent active={active} />
        </aside>
    );
}

// Below `lg`: a 56px bar (menu button, brand, active outlet, avatar) whose button opens the sidebar as a
// left drawer. The drawer closes on every Inertia navigation and when the window grows past `lg`.
export function AppTopbar({ active }: { active?: NavId }) {
    const { auth, activeOutlet } = usePage().props;
    const [open, setOpen] = useState(false);

    useEffect(() => router.on('navigate', () => setOpen(false)), []);

    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 64rem)');
        const close = () => desktop.matches && setOpen(false);
        desktop.addEventListener('change', close);

        return () => desktop.removeEventListener('change', close);
    }, []);

    return (
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2.5 border-b border-border bg-sidebar px-3 lg:hidden">
            <button
                type="button"
                aria-label="Buka navigasi"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className={cn(
                    'flex size-9 items-center justify-center rounded-lg text-foreground hover:bg-card',
                    focusRing,
                )}
            >
                <MenuIcon className="size-5" />
            </button>
            <BrandMark />
            <span className="min-w-0 truncate text-label font-semibold">{activeOutlet?.name ?? 'Restaurant POS'}</span>
            {auth.user && (
                <span
                    aria-hidden
                    className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-bold text-primary-strong"
                >
                    {auth.user.initials}
                </span>
            )}
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent
                    side="left"
                    className="gap-0 bg-sidebar data-[side=left]:w-72 data-[side=left]:max-w-[85vw]"
                >
                    <SheetTitle className="sr-only">Navigasi</SheetTitle>
                    <SidebarContent active={active} />
                </SheetContent>
            </Sheet>
        </header>
    );
}

// `active` names the nav item to highlight; without it the item whose href starts the current URL wins.
function SidebarContent({ active }: { active?: NavId }) {
    const { url, props } = usePage();
    const { auth, outlets, activeOutlet } = props;
    const user = auth.user;
    const allowed = user ? allowedFor[user.role] : null;
    const path = new URL(url, 'http://localhost').pathname;

    const hrefs: Partial<Record<NavId, string>> = {
        pos: `/outlets/${activeOutlet?.id}/menu-items`,
        orders: `/outlets/${activeOutlet?.id}/orders`,
    };

    return (
        <>
            <div className="flex flex-col gap-3.5 px-4 pt-5 pb-4">
                <div className="flex items-center gap-2">
                    <BrandMark />
                    <span className="text-ui font-bold">Restaurant POS</span>
                </div>
                <OutletSwitcher outlets={outlets} active={activeOutlet} />
            </div>

            <nav aria-label="Navigasi utama" className="flex flex-1 flex-col overflow-y-auto px-2.5 pt-1 pb-2.5">
                {navigation.map(({ group, items }) => {
                    const visible = items.filter(
                        (item) => hrefs[item.id] && (allowed === null || allowed.includes(item.id)),
                    );

                    if (visible.length === 0) {
                        return null;
                    }

                    return (
                        <div key={group} className="flex flex-col gap-0.5 pb-3.5">
                            <p className="text-micro font-bold tracking-group text-faint-foreground uppercase">
                                {group}
                            </p>
                            {visible.map((item) => {
                                const on = active ? active === item.id : path === hrefs[item.id];

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={on ? 'page' : undefined}
                                        className={cn(
                                            'flex h-8 items-center justify-between gap-2 rounded-md px-2.5 text-sm transition-colors',
                                            on
                                                ? 'bg-card font-semibold text-foreground inset-ring-1 inset-ring-border'
                                                : 'font-medium text-subtle-foreground hover:bg-card/60',
                                            focusRing,
                                        )}
                                    >
                                        <span className="flex items-center gap-2">
                                            <span
                                                aria-hidden
                                                className={cn('h-3.5 w-0.75 rounded-xs', on && 'bg-primary')}
                                            />
                                            {item.label}
                                        </span>
                                        {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                                    </Link>
                                );
                            })}
                        </div>
                    );
                })}
            </nav>

            {user && (
                <div className="flex items-center gap-2.5 border-t border-border px-3.5 pt-3 pb-3.5">
                    <span
                        aria-hidden
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-bold text-primary-strong"
                    >
                        {user.initials}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-label font-semibold">{user.name}</span>
                        <span className="truncate text-caption text-muted-foreground">
                            {roleLabels[user.role]}
                            {activeOutlet && ` · ${activeOutlet.name}`}
                        </span>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        aria-label="Keluar"
                        className={cn(
                            'flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-card hover:text-foreground',
                            focusRing,
                        )}
                    >
                        <LogOutIcon className="size-4" />
                    </Link>
                </div>
            )}
        </>
    );
}

// Until outlet membership exists, choosing an outlet only adds `?outlet=` (the local demo data reads it).
function OutletSwitcher({
    outlets,
    active,
}: {
    outlets: { id: string; name: string }[];
    active: { id: string; name: string } | null;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                disabled={outlets.length === 0}
                className={cn(
                    'flex h-10 w-full items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-left disabled:cursor-default',
                    focusRing,
                )}
            >
                <StoreIcon className="size-4 shrink-0 text-subtle-foreground" />
                <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label leading-4 font-semibold">
                        {active?.name ?? 'Belum ada outlet'}
                    </span>
                    <span className="text-caption leading-3.5 text-muted-foreground">Outlet aktif</span>
                </span>
                <ChevronDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-52">
                <DropdownMenuRadioGroup
                    value={active?.id ?? ''}
                    onValueChange={(id: string) => router.visit(`/outlets/${id}/menu-items`)}
                >
                    {outlets.map((outlet) => (
                        <DropdownMenuRadioItem key={outlet.id} value={outlet.id}>
                            {outlet.name}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
