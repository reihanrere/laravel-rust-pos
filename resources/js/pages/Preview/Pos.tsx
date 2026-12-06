import { Head, usePage } from '@inertiajs/react';

import KasirLayout, { NoShiftBanner } from '@/layouts/kasir-layout';

// Replica of the POS shell (frames 01.1, 01.3): compare the top bar; `?shift=none` shows the locked state.
// The catalog and cart are feature work, so the body is a placeholder.
export default function Kasir() {
    const { shift } = usePage().props;

    return (
        <>
            <Head title="Kasir" />
            {!shift && <NoShiftBanner />}
            <div className="flex min-h-0 flex-1 max-md:flex-col">
                <Placeholder className="flex-1">Katalog menu (halaman fitur)</Placeholder>
                <Placeholder className="border-border bg-card max-md:border-t md:w-100 md:border-l">
                    Keranjang (halaman fitur)
                </Placeholder>
            </div>
        </>
    );
}

Kasir.layout = KasirLayout;

function Placeholder({ className, children }: { className?: string; children: string }) {
    return (
        <section className={`flex items-center justify-center p-5 text-label text-faint-foreground ${className ?? ''}`}>
            {children}
        </section>
    );
}
