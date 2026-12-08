import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { PlusIcon, SearchIcon, Trash2Icon } from 'lucide-react';

import { Field } from '@/components/field';
import { MoneyInput } from '@/components/money-input';
import { MoneyText } from '@/components/money-text';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogBody,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { QuantityStepper } from '@/components/quantity-stepper';
import { Kbd } from '@/components/ui/kbd';
import { focusRing } from '@/lib/focus';
import { formatRupiah } from '@/lib/money';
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
export default function Index({ menuItems, outlet }: Props) {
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
                    outlet={outlet}
                />
            </div>
        </>
    );
}

const quickCashAmounts = [20_000, 50_000, 100_000];

interface CashPaymentDialogProps {
    open: boolean;
    onClose: () => void;
    outlet: Outlet;
    lines: { item: MenuItem; quantity: number }[];
    quantity: number;
    total: number;
}

// The cash payment dialog (frame 01.4 in p_kasir.py).
function CashPaymentDialog({ open, onClose, outlet, lines, quantity, total }: CashPaymentDialogProps) {
    const form = useForm<{ checkout_key: string; cash_received: number | null }>({
        checkout_key: '',
        cash_received: null,
    });
    const change = form.data.cash_received === null ? null : form.data.cash_received - total;
    const isShort = change !== null && change < 0;

    useEffect(() => {
        if (open) form.setData({ checkout_key: crypto.randomUUID(), cash_received: null });
    }, [open]);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            items: lines.map(({ item, quantity }) => ({ outlet_menu_item_id: item.id, quantity })),
        }));
        form.post(`/outlets/${outlet.id}/orders`);
        form.reset();
    }

    return (
        <Dialog open={open} onOpenChange={(next) => !next && !form.processing && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Bayar tunai</DialogTitle>
                    <DialogDescription>{`${lines.length} menu · ${quantity} porsi`}</DialogDescription>
                </DialogHeader>
                <form onSubmit={submit} className="contents">
                    <DialogBody>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3.5">
                            <span className="text-sm font-semibold text-subtle-foreground">Total tagihan</span>
                            <MoneyText value={total} className="text-title font-bold" />
                        </div>
                        <Field
                            label="Uang diterima"
                            error={
                                form.errors.cash_received ??
                                (isShort ? `Uang kurang ${formatRupiah(-change)}. Pembayaran ditolak.` : undefined)
                            }
                        >
                            <MoneyInput
                                size="lg"
                                value={form.data.cash_received}
                                onValueChange={(value) => form.setData('cash_received', value)}
                            />
                        </Field>
                        <div className="grid grid-cols-4 gap-2">
                            <Button
                                type="button"
                                variant={form.data.cash_received === total ? 'dark' : 'secondary'}
                                className="h-10"
                                onClick={() => form.setData('cash_received', total)}
                            >
                                Uang pas
                            </Button>
                            {quickCashAmounts.map((amount) => (
                                <Button
                                    key={amount}
                                    type="button"
                                    variant={form.data.cash_received === amount ? 'dark' : 'secondary'}
                                    className="h-10"
                                    onClick={() => form.setData('cash_received', amount)}
                                >
                                    <MoneyText value={amount} prefix={false} />
                                </Button>
                            ))}
                        </div>
                        {change !== null && (
                            <div
                                className={cn(
                                    'flex items-center justify-between gap-2 rounded-xl px-4 py-3.5',
                                    isShort ? 'bg-destructive-muted text-destructive' : 'bg-success-muted text-success',
                                )}
                            >
                                <span className="text-ui font-bold">{isShort ? 'Kurang' : 'Kembalian'}</span>
                                <MoneyText value={change} className="text-display font-bold" />
                            </div>
                        )}
                        {Object.keys(form.errors).some((key) => key.startsWith('items')) && (
                            <p className="text-sm text-destructive">
                                Ada menu yang tidak tersedia lagi. Periksa pesanan.
                            </p>
                        )}
                    </DialogBody>
                    <DialogFooter>
                        <DialogClose render={<Button type="button" variant="secondary" />}>Batal</DialogClose>
                        <Button type="submit" disabled={form.data.cash_received === null || isShort || form.processing}>
                            Selesaikan pembayaran
                            <Kbd inverse>Enter</Kbd>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface OrderPanelProps {
    quantities: Record<string, number>;
    menuItems: MenuItem[];
    onIncrement: (id: string) => void;
    onDecrement: (id: string) => void;
    onClear: () => void;
    lastAdded: { id: string } | null;
    outlet: Outlet;
}

function OrderPanel({ quantities, menuItems, onIncrement, onDecrement, onClear, lastAdded, outlet }: OrderPanelProps) {
    const list = useRef<HTMLUListElement>(null);
    const payButton = useRef<HTMLButtonElement>(null);
    const [openModal, setOpenModal] = useState<boolean>(false);
    const menuById = new Map(menuItems.map((item) => [item.id, item]));
    const lines = Object.entries(quantities).flatMap(([id, quantity]) => {
        const item = menuById.get(id);
        return item ? [{ item, quantity }] : [];
    });
    const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
    const total = lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0);
    const canPay = totalQuantity > 0;

    useEffect(() => {
        if (!lastAdded) return;
        list.current?.querySelector(`[data-id="${lastAdded.id}"]`)?.scrollIntoView({ block: 'nearest' });
    }, [lastAdded]);

    useEffect(() => {
        function openPayment(event: KeyboardEvent) {
            if (event.key === 'F9') {
                event.preventDefault();
                // A disabled button ignores click(), so F9 does nothing while the cart is empty...
                payButton.current?.click();
            }
        }

        window.addEventListener('keydown', openPayment);

        return () => window.removeEventListener('keydown', openPayment);
    }, []);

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
                <Button
                    ref={payButton}
                    onClick={() => setOpenModal(true)}
                    size="lg"
                    className="w-full"
                    disabled={!canPay}
                >
                    Bayar tunai
                    <Kbd inverse={canPay}>F9</Kbd>
                </Button>
            </footer>
            <CashPaymentDialog
                open={openModal}
                onClose={() => setOpenModal(false)}
                quantity={totalQuantity}
                total={total}
                outlet={outlet}
                lines={lines}
            />
        </aside>
    );
}
