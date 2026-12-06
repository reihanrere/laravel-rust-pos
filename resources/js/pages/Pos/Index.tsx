import { useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { PlusIcon, SearchIcon, Trash2Icon } from 'lucide-react';

import { MoneyText } from '@/components/money-text';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/quantity-stepper';
import { Kbd } from '@/components/ui/kbd';
import { focusRing } from '@/lib/focus';
import { cn } from '@/lib/utils';
import type { Outlet } from '@/types';

interface MenuItem {
    id: string;
    price: number;
    menu_item: { name: string };
}

interface Props {
    outlet: Outlet;
    menuItems: MenuItem[];
}

// The cashier's screen (frame 01.2 in p_kasir.py): the outlet's menu on the left, the order on the right.
export default function Index({ menuItems }: Props) {
    const [search, setSearch] = useState('');
    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const [lastAdded, setLastAdded] = useState<{ id: string } | null>(null);
    const searchInput = useRef<HTMLInputElement>(null);
    const query = search.trim().toLowerCase();
    const visible = query ? menuItems.filter((item) => item.menu_item.name.toLowerCase().includes(query)) : menuItems;

    const increment = (id: string) => setQuantities((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    const decrement = (id: string) =>
        setQuantities((current) => {
            const next = { ...current };
            if (next[id] > 1) next[id] -= 1;
            else delete next[id];
            return next;
        });
    const addFromMenu = (id: string) => {
        increment(id);
        setLastAdded({ id });
    };
    const clear = () => setQuantities({});

    useEffect(() => {
        function focusSearch(event: KeyboardEvent) {
            if (event.key === 'F2') {
                event.preventDefault();
                searchInput.current?.focus();
            }
        }

        window.addEventListener('keydown', focusSearch);

        return () => window.removeEventListener('keydown', focusSearch);
    }, []);

    return (
        <>
            <Head title="Kasir" />
            <div className="flex min-h-0 flex-1 max-md:flex-col">
                <section aria-label="Menu" className="flex min-h-0 flex-1 flex-col gap-4 p-3 sm:p-5">
                    <div
                        className={cn(
                            'flex h-11 shrink-0 items-center gap-2.5 rounded-xl border bg-card pr-3 pl-3.5 transition-colors',
                            'focus-within:border-primary focus-within:inset-ring-1 focus-within:inset-ring-primary',
                            search ? 'border-primary' : 'border-input',
                        )}
                    >
                        <SearchIcon className="size-4.5 shrink-0 text-muted-foreground" />
                        <input
                            ref={searchInput}
                            type="search"
                            aria-label="Cari menu"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari menu"
                            className="h-full min-w-0 flex-1 bg-transparent text-ui outline-none placeholder:text-faint-foreground"
                        />
                        <Kbd className="max-md:hidden">F2</Kbd>
                    </div>

                    {visible.length > 0 ? (
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                            <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
                                {visible.map((item) => {
                                    const quantity = quantities[item.id] ?? 0;

                                    return (
                                        <li key={item.id}>
                                            <button
                                                type="button"
                                                onClick={() => addFromMenu(item.id)}
                                                className={cn(
                                                    'flex h-28 w-full flex-col items-start justify-between rounded-xl border bg-card p-3.5 text-left transition-colors select-none',
                                                    quantity > 0
                                                        ? 'border-primary inset-ring-1 inset-ring-primary'
                                                        : 'border-border hover:border-input',
                                                    focusRing,
                                                )}
                                            >
                                                <span className="flex w-full items-start justify-between gap-2">
                                                    <span className="text-ui font-semibold">{item.menu_item.name}</span>
                                                    {quantity > 0 && (
                                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-xs font-bold text-primary-foreground tabular-nums">
                                                            {quantity}
                                                        </span>
                                                    )}
                                                </span>
                                                <MoneyText value={item.price} className="text-ui font-semibold" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ) : (
                        <p className="py-10 text-center text-sm text-muted-foreground">
                            {menuItems.length > 0
                                ? `Tidak ada menu bernama “${search.trim()}”.`
                                : 'Outlet ini belum punya menu yang dijual.'}
                        </p>
                    )}
                </section>

                <OrderPanel
                    quantities={quantities}
                    menuItems={menuItems}
                    onIncrement={increment}
                    onDecrement={decrement}
                    onClear={clear}
                    lastAdded={lastAdded}
                />
            </div>
        </>
    );
}

interface OrderPanelProps {
    quantities: Record<string, number>;
    menuItems: MenuItem[];
    onIncrement: (id: string) => void;
    onDecrement: (id: string) => void;
    onClear: () => void;
    lastAdded: { id: string } | null;
}

function OrderPanel({ quantities, menuItems, onIncrement, onDecrement, onClear, lastAdded }: OrderPanelProps) {
    const list = useRef<HTMLUListElement>(null);
    const menuById = new Map(menuItems.map((item) => [item.id, item]));
    const lines = Object.entries(quantities).flatMap(([id, quantity]) => {
        const item = menuById.get(id);
        return item ? [{ item, quantity }] : [];
    });
    const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
    const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);

    useEffect(() => {
        if (!lastAdded) return;
        list.current?.querySelector(`[data-id="${lastAdded.id}"]`)?.scrollIntoView({ block: 'nearest' });
    }, [lastAdded]);

    return (
        <aside
            aria-label="Pesanan"
            className="flex min-h-0 shrink-0 flex-col border-border bg-card max-md:border-t md:w-100 md:border-l xl:w-105"
        >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border py-4 pr-4 pl-5">
                <div className="flex flex-col gap-0.5">
                    <h2 className="text-lg font-bold">Pesanan baru</h2>
                    <p className="text-label text-muted-foreground">
                        {totalQuantity > 0 ? `${lines.length} menu · ${totalQuantity} porsi` : 'Belum ada item'}
                    </p>
                </div>
                <Button onClick={onClear} variant="ghost" size="sm" disabled={totalQuantity === 0}>
                    <Trash2Icon />
                    Kosongkan
                </Button>
            </header>

            {totalQuantity > 0 ? (
                <ul ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain motion-safe:scroll-smooth">
                    {lines.map(({ item, quantity }) => (
                        <li
                            key={item.id}
                            data-id={item.id}
                            className="flex items-center gap-3 border-b border-border px-5 py-3.5"
                        >
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="text-ui font-semibold">{item.menu_item.name}</span>
                                <span className="font-mono text-xs text-muted-foreground">
                                    <MoneyText value={item.price} /> / porsi
                                </span>
                            </div>
                            <QuantityStepper
                                value={quantity}
                                label={item.menu_item.name}
                                onDecrement={() => onDecrement(item.id)}
                                onIncrement={() => onIncrement(item.id)}
                            />
                            <MoneyText
                                value={item.price * quantity}
                                prefix={false}
                                className="w-21 text-right text-ui font-semibold"
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2.5 p-10 text-center">
                    <span className="flex size-14 items-center justify-center rounded-xl border-[1.5px] border-dashed border-input text-faint-foreground">
                        <PlusIcon className="size-5.5" />
                    </span>
                    <p className="text-base font-bold">Keranjang kosong</p>
                    <p className="max-w-65 text-sm leading-normal text-muted-foreground">
                        Ketuk menu di kiri, atau tekan F2 lalu ketik nama menu.
                    </p>
                </div>
            )}

            <footer className="shrink-0 flex flex-col gap-3 border-t border-border bg-background p-5">
                <div className="flex items-center justify-between text-sm text-subtle-foreground">
                    <span>Subtotal ({totalQuantity} porsi)</span>
                    <MoneyText value={total} prefix={false} />
                </div>
                <div className="flex items-end justify-between gap-2">
                    <span className="text-base font-bold">Total</span>
                    <MoneyText value={total} className="text-money font-bold" />
                </div>
                <Button size="lg" className="w-full" disabled>
                    Bayar tunai
                    <Kbd inverse>F9</Kbd>
                </Button>
            </footer>
        </aside>
    );
}
