import { useEffect, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Check, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { BulkBar } from '@/components/bulk-bar';
import { DataTable, type DataTableSort } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { Field } from '@/components/field';
import { MoneyInput } from '@/components/money-input';
import { Note } from '@/components/note';
import { PageHeader } from '@/components/page-header';
import { TablePagination } from '@/components/table-pagination';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogBody,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Sheet,
    SheetBody,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { readQuery } from '@/lib/url-query';

import { menuPage, type MenuRow } from './fixtures';
import { MenuFilters, menuColumns } from './menu-table';

// Replica of frames 04.1–04.7. `?state=` picks the frame: bulk (04.2), empty (04.3, with `search=rendang`),
// create (04.4), delete (04.7); none is the list (04.1).
export default function Menu() {
    const { url, props } = usePage();
    const query = readQuery(url);
    const state = query.get('state');
    const outlet = props.activeOutlet?.name ?? 'outlet ini';
    const sort: DataTableSort = {
        column: query.get('sort') ?? 'name',
        direction: query.get('dir') === 'desc' ? 'desc' : 'asc',
    };
    const [selection, setSelection] = useState(() => new Set<string>(state === 'bulk' ? ['menu-5', 'menu-7'] : []));
    const [creating, setCreating] = useState(state === 'create');
    const [deleting, setDeleting] = useState<MenuRow | null>(
        state === 'delete' ? (menuPage.data.find((row) => row.name === 'Es Teh Manis') ?? null) : null,
    );

    useEffect(() => {
        if (state === 'bulk') {
            toast.success('Harga Nasi Goreng Kampung diperbarui', {
                description: 'Rp28.000 → Rp30.000. Berlaku untuk order berikutnya.',
                action: { label: 'Lihat audit', onClick: () => undefined },
            });
        }
    }, [state]);

    return (
        <>
            <Head title="Menu outlet" />
            <PageHeader
                title="Menu outlet"
                subtitle={`Harga dan ketersediaan di bawah hanya berlaku untuk ${outlet}.`}
                actions={
                    <Button onClick={() => setCreating(true)}>
                        <Plus />
                        Tambah menu
                    </Button>
                }
            />
            <Tabs defaultValue="all">
                <TabsList variant="line">
                    <TabsTrigger value="all" count={16}>
                        Semua
                    </TabsTrigger>
                    <TabsTrigger value="active" count={15}>
                        Aktif
                    </TabsTrigger>
                    <TabsTrigger value="inactive" count={1}>
                        Nonaktif
                    </TabsTrigger>
                </TabsList>
            </Tabs>
            <MenuFilters />

            {state === 'empty' ? (
                <EmptyState
                    icon={<Search />}
                    title={`Belum ada menu bernama “${query.get('search') ?? 'rendang'}”`}
                    description={`Menu yang dicari tidak ada di ${outlet}. Tambahkan dari katalog atau buat menu baru.`}
                    action={
                        <Button size="sm" onClick={() => setCreating(true)}>
                            <Plus />
                            Tambah “{query.get('search') ?? 'rendang'}”
                        </Button>
                    }
                />
            ) : (
                <>
                    {selection.size > 0 && (
                        <BulkBar
                            count={selection.size}
                            onClear={() => setSelection(new Set())}
                            actions={[
                                { label: 'Aktifkan', icon: <Check />, onClick: () => undefined },
                                { label: 'Nonaktifkan', icon: <Eye />, onClick: () => undefined },
                                { label: 'Hapus', icon: <Trash2 />, danger: true, onClick: () => undefined },
                            ]}
                        />
                    )}
                    <DataTable
                        columns={menuColumns}
                        rows={menuPage.data}
                        getRowId={(row) => row.id}
                        sort={sort}
                        selection={selection}
                        onSelectionChange={setSelection}
                        rowHeight={56}
                        rowActions={(row) => (
                            <>
                                <Button variant="ghost" size="icon-sm" aria-label={`Ubah ${row.name}`}>
                                    <Pencil />
                                </Button>
                                <Button
                                    variant="danger-ghost"
                                    size="icon-sm"
                                    aria-label={`Hapus ${row.name}`}
                                    onClick={() => setDeleting(row)}
                                >
                                    <Trash2 />
                                </Button>
                            </>
                        )}
                    />
                    <TablePagination paginator={menuPage} />
                </>
            )}

            <Sheet open={creating} onOpenChange={setCreating}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Tambah menu</SheetTitle>
                        <SheetDescription>{outlet}</SheetDescription>
                    </SheetHeader>
                    <SheetBody>
                        <Field
                            label="Nama menu"
                            required
                            help="Pilih dari katalog jika sudah dijual di outlet lain, atau ketik nama baru."
                        >
                            <Input defaultValue="Rendang Sapi" autoFocus />
                        </Field>
                        <Field label="Harga jual" required>
                            <MoneyInput name="price" defaultValue={38000} />
                        </Field>
                    </SheetBody>
                    <SheetFooter>
                        <SheetClose render={<Button variant="secondary" />}>Batal</SheetClose>
                        <Button>Simpan menu</Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogMedia>
                            <Trash2 />
                        </AlertDialogMedia>
                        <AlertDialogTitle>Hapus {deleting?.name}?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Menu hilang dari POS {outlet}. Riwayat order lama tetap tersimpan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogBody>
                        <Note tone="info">Pilih Nonaktifkan kalau menu hanya sementara tidak dijual.</Note>
                    </AlertDialogBody>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction>Hapus menu</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

Menu.layout = { active: 'Menu' };
