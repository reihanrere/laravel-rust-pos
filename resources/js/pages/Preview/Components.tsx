import { useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Eye, Lock, Pencil, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import { BrandMark } from '@/components/brand-mark';
import { BulkBar } from '@/components/bulk-bar';
import { DataTable, type DataTableSort } from '@/components/data-table';
import { EmptyState } from '@/components/empty-state';
import { Field } from '@/components/field';
import { MoneyInput } from '@/components/money-input';
import { MoneyText } from '@/components/money-text';
import { Note } from '@/components/note';
import { PageHeader } from '@/components/page-header';
import { QuantityStepper } from '@/components/quantity-stepper';
import { optionsFrom, SearchSelect, type SelectOption } from '@/components/search-select';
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
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    Dialog,
    DialogBody,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetBody,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { readQuery } from '@/lib/url-query';

import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

import { demoPage, menuPage } from './fixtures';
import { MenuFilters, menuColumns } from './menu-table';

// Frame replicas, to compare side by side with the PNG exports.
const replicas = [
    ['04.1 Menu', '/_preview/menu'],
    ['04.2 bulk', '/_preview/menu?state=bulk'],
    ['04.3 kosong', '/_preview/menu?state=empty&search=rendang'],
    ['04.4 tambah', '/_preview/menu?state=create'],
    ['04.7 hapus', '/_preview/menu?state=delete'],
    ['03.5 Tutup shift (kasir)', '/_preview/close-shift?persona=cashier'],
    ['01.1 POS', '/_preview/pos'],
    ['01.3 POS tanpa shift', '/_preview/pos?shift=none'],
    ['06.1 Dapur', '/_preview/kitchen'],
    ['03.1 Login', '/_preview/login'],
    ['03.2 Login gagal', '/_preview/login?error=1'],
    ['03.3 Pilih outlet', '/_preview/pick-outlet?persona=cashier'],
    ['Load more', '/_preview/load-more'],
] as const;

const kinds = ['primary', 'secondary', 'ghost', 'danger', 'danger-ghost', 'dark'] as const;
const sizes = ['sm', 'md', 'lg'] as const;
const tones: BadgeTone[] = ['ok', 'warn', 'bad', 'info', 'accent', 'muted', 'ink'];
const categories: SelectOption[] = [
    { value: 'makanan', label: 'Makanan' },
    { value: 'minuman', label: 'Minuman' },
    { value: 'camilan', label: 'Camilan' },
    { value: 'paket', label: 'Paket hemat' },
];
const ingredients = optionsFrom('/_preview/options');
const statuses = [
    { label: 'Semua', value: 'all' },
    { label: 'Dijual', value: 'active' },
    { label: 'Nonaktif', value: 'inactive' },
];

function Section({ title, source, children }: { title: string; source: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-baseline gap-3">
                <h2 className="text-lg font-bold">{title}</h2>
                <span className="font-mono text-xs text-muted-foreground">{source}</span>
            </div>
            <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">{children}</div>
        </section>
    );
}

function Row({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            {label && (
                <span className="w-28 shrink-0 text-caption font-semibold tracking-caps text-muted-foreground uppercase">
                    {label}
                </span>
            )}
            {children}
        </div>
    );
}

function FieldStack({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex w-80 flex-col gap-1.5">
            <Label>{label}</Label>
            {children}
        </div>
    );
}

export default function Components() {
    return (
        <div className="flex max-w-6xl flex-col gap-10">
            <Head title="Preview komponen" />
            <header className="flex flex-col gap-1">
                <p className="text-xs font-medium text-muted-foreground">Dev / Preview</p>
                <h1 className="text-title font-bold">Komponen dasar</h1>
                <p className="text-sm text-muted-foreground">
                    Ukuran diambil dari personal-docs/design/generator/ui.py. Bandingkan dengan PNG di
                    personal-docs/design/exports.
                </p>
                <nav
                    aria-label="Replika frame"
                    className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-label font-semibold"
                >
                    {replicas.map(([label, href]) => (
                        <Link key={href} href={href} className="text-primary-strong underline underline-offset-2">
                            {label}
                        </Link>
                    ))}
                </nav>
            </header>

            <Section title="Button" source="ui.py UI.button · 04.1, 04.7, 01.3, 03.5">
                {kinds.map((kind) => (
                    <Row key={kind} label={kind}>
                        {sizes.map((size) => (
                            <Button key={size} variant={kind} size={size}>
                                {kind === 'danger' || kind === 'danger-ghost' ? <Trash2 /> : <Plus />}
                                Tambah menu
                            </Button>
                        ))}
                        <Button variant={kind} size="icon-md" aria-label="Ubah">
                            <Pencil />
                        </Button>
                        <Button variant={kind} disabled>
                            Nonaktif
                        </Button>
                    </Row>
                ))}
                <Row label="lebar penuh">
                    <div className="flex w-96 flex-col gap-2">
                        <Button size="lg" className="w-full">
                            Masuk
                        </Button>
                        <Button size="lg" variant="dark" className="w-full">
                            <Printer />
                            Cetak
                        </Button>
                        <Button size="lg" className="w-full" disabled>
                            <Lock />
                            Bayar tunai
                        </Button>
                    </div>
                </Row>
                <Row label="ikon sm">
                    <Button variant="ghost" size="icon-sm" aria-label="Tutup">
                        <X />
                    </Button>
                    <Button variant="secondary" size="sm">
                        Back-office
                        <ArrowRight />
                    </Button>
                    <Button variant="link">Lupa kata sandi?</Button>
                </Row>
            </Section>

            <Section title="Badge" source="ui.py UI.badge · 04.1, 02.1, 06.1">
                <Row label="tone">
                    {tones.map((tone) => (
                        <Badge key={tone} tone={tone}>
                            {tone}
                        </Badge>
                    ))}
                </Row>
                <Row label="dot">
                    <Badge tone="ok" dot>
                        Lunas
                    </Badge>
                    <Badge tone="warn" dot>
                        Menunggu
                    </Badge>
                    <Badge tone="bad" dot>
                        Batal
                    </Badge>
                    <Badge tone="info" dot>
                        QRIS
                    </Badge>
                </Row>
                <Row label="mono">
                    <Badge tone="accent" mono>
                        16
                    </Badge>
                    <Badge tone="muted" mono>
                        15
                    </Badge>
                </Row>
            </Section>

            <Section title="Kbd" source="ui.py UI.kbd · sidebar 04.1">
                <Row label="terang">
                    <Kbd>F1</Kbd>
                    <Kbd>Esc</Kbd>
                    <Kbd>Enter</Kbd>
                </Row>
                <Row label="gelap">
                    <div className="flex gap-2 rounded-lg bg-inverse p-3">
                        <Kbd inverse>F1</Kbd>
                        <Kbd inverse>F2</Kbd>
                    </div>
                </Row>
            </Section>

            <Section title="Input" source="ui.py UI.field · 04.4, 03.1, 03.2, 03.4">
                <div className="flex flex-wrap gap-6">
                    <FieldStack label="Nama menu">
                        <Input placeholder="Contoh: Nasi Goreng Kampung" />
                    </FieldStack>
                    <FieldStack label="Email">
                        <Input defaultValue="rani@warungdago.id" />
                    </FieldStack>
                    <FieldStack label="Kata sandi (error)">
                        <Input type="password" defaultValue="rahasia123" aria-invalid />
                    </FieldStack>
                    <FieldStack label="Outlet (disabled)">
                        <Input defaultValue="Cabang Dago" disabled />
                    </FieldStack>
                    <FieldStack label="Harga jual">
                        <InputGroup>
                            <InputGroupAddon>Rp</InputGroupAddon>
                            <InputGroupInput className="font-mono tabular-nums" defaultValue="28.000" />
                        </InputGroup>
                    </FieldStack>
                    <FieldStack label="Takaran">
                        <InputGroup>
                            <InputGroupInput className="font-mono tabular-nums" defaultValue="180" />
                            <InputGroupAddon align="inline-end">gram</InputGroupAddon>
                        </InputGroup>
                    </FieldStack>
                    <FieldStack label="Cari">
                        <InputGroup>
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            <InputGroupInput placeholder="Cari nama menu" />
                        </InputGroup>
                    </FieldStack>
                    <FieldStack label="Kas awal di laci (besar)">
                        <InputGroup size="lg">
                            <InputGroupAddon>Rp</InputGroupAddon>
                            <InputGroupInput size="lg" defaultValue="500.000" />
                        </InputGroup>
                    </FieldStack>
                    <FieldStack label="Alasan koreksi">
                        <Textarea placeholder="Tulis alasan koreksi stok" />
                    </FieldStack>
                </div>
            </Section>

            <Section title="Select" source="ui.py UI.select · 04.4, 07.2">
                <div className="flex flex-wrap items-end gap-6">
                    <FieldStack label="Status">
                        <Select items={statuses} defaultValue="all">
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {statuses.map((status) => (
                                    <SelectItem key={status.value} value={status.value}>
                                        {status.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FieldStack>
                    <Select items={[{ label: '10 / hal', value: '10' }]} defaultValue="10">
                        <SelectTrigger size="sm" className="w-auto font-mono">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10">10 / hal</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </Section>

            <Section title="Checkbox, switch, radio" source="ui.py checkbox/switch/radio · 04.1, 04.2, 03.1, 11.5">
                <Row label="checkbox">
                    <Checkbox />
                    <Checkbox defaultChecked />
                    <label className="flex items-center gap-2 text-sm text-subtle-foreground">
                        <Checkbox defaultChecked />
                        Ingat saya di perangkat ini
                    </label>
                    <Checkbox disabled />
                </Row>
                <Row label="switch">
                    <label className="flex items-center gap-2 text-label font-medium text-subtle-foreground">
                        <Switch defaultChecked />
                        Dijual
                    </label>
                    <label className="flex items-center gap-2 text-label font-medium text-muted-foreground">
                        <Switch />
                        Tidak dijual
                    </label>
                </Row>
                <Row label="radio">
                    <RadioGroup defaultValue="cashier" className="flex w-auto gap-5">
                        {[
                            ['owner', 'Owner'],
                            ['cashier', 'Kasir'],
                            ['kitchen', 'Dapur'],
                        ].map(([value, label]) => (
                            <label key={value} className="flex items-center gap-2 text-sm font-medium">
                                <RadioGroupItem value={value} />
                                {label}
                            </label>
                        ))}
                    </RadioGroup>
                </Row>
            </Section>

            <Section title="Tabs" source="ui.py UI.seg / UI.tabs_line · 01.1, 05.1, 04.1, 11.1">
                <Row label="segmented">
                    <Tabs defaultValue="all">
                        <TabsList>
                            <TabsTrigger value="all" count={16}>
                                Semua
                            </TabsTrigger>
                            <TabsTrigger value="available" count={15}>
                                Tersedia
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <Tabs defaultValue="revenue">
                        <TabsList>
                            <TabsTrigger value="revenue">Omzet</TabsTrigger>
                            <TabsTrigger value="orders">Order</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </Row>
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
            </Section>

            <Section title="Card" source="ui.py UI.card · 05.1, 03.5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardDescription>Omzet hari ini</CardDescription>
                            <CardTitle className="font-mono text-title tabular-nums">Rp4.286.000</CardTitle>
                        </CardHeader>
                        <CardContent className="text-muted-foreground">128 order · rata-rata Rp33.484</CardContent>
                    </Card>
                </div>
            </Section>
            <CompositeSections />
        </div>
    );
}

function CompositeSections() {
    const { url } = usePage();
    const query = readQuery(url);
    const open = query.get('open');
    const sort: DataTableSort = query.get('sort')
        ? { column: query.get('sort') ?? '', direction: query.get('dir') === 'desc' ? 'desc' : 'asc' }
        : { column: 'name', direction: 'asc' };
    const [selection, setSelection] = useState(() => new Set<string>(query.get('bulk') ? ['menu-5', 'menu-7'] : []));
    const [price, setPrice] = useState<number | null>(28000);
    const [portions, setPortions] = useState(2);
    const page = demoPage(Number(query.get('page') ?? 1), Number(query.get('per_page') ?? 10));
    const [picked, setPicked] = useState<SelectOption[]>([
        { value: 'ingredient-6', label: 'Beras', description: 'kg' },
    ]);

    return (
        <>
            <Section title="PageHeader + BrandMark" source="ui.py UI.shell · 04.1, 03.5">
                <PageHeader
                    title="Menu outlet"
                    subtitle="Harga dan ketersediaan di bawah hanya berlaku untuk Cabang Dago."
                    crumbs={[{ label: 'Katalog', href: '/_preview' }, { label: 'Menu' }]}
                    actions={
                        <Button>
                            <Plus />
                            Tambah menu
                        </Button>
                    }
                />
                <Row label="brand">
                    <BrandMark />
                    <BrandMark size={30} />
                    <div className="flex gap-2 rounded-lg bg-inverse p-3">
                        <BrandMark tone="inverse" />
                    </div>
                </Row>
            </Section>

            <Section title="Field, MoneyInput, MoneyText" source="ui.py UI.field / lib.money · 04.4, 04.5, 03.4">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Nama menu" required hint="Maks. 60 karakter" help="Nama tampil di POS dan struk.">
                        <Input defaultValue="Nasi Goreng Kampung" />
                    </Field>
                    <Field label="Nama menu" required error="Nama sudah dipakai di Cabang Dago.">
                        <Input defaultValue="Es Teh Manis" />
                    </Field>
                    <Field label="Harga jual" required help={price === null ? 'Wajib diisi.' : undefined}>
                        <MoneyInput name="price" value={price} onValueChange={setPrice} />
                    </Field>
                    <Field label="Kas awal di laci" help="Hitung uang di laci sebelum transaksi pertama.">
                        <MoneyInput name="opening_cash" size="lg" defaultValue={500000} />
                    </Field>
                </div>
                <Row label="money">
                    <MoneyText value={28000} className="text-ui font-semibold" />
                    <MoneyText value={-5000} className="text-sm" />
                    <MoneyText value={2000} sign className="text-sm text-success" />
                    <MoneyText value={50000} prefix={false} className="text-sm" />
                </Row>
            </Section>

            <Section title="QuantityStepper" source="p_kasir.py stepper · 01.1">
                <Row label="interaktif">
                    <QuantityStepper
                        value={portions}
                        label="Es Teh Manis"
                        onDecrement={() => setPortions((count) => Math.max(0, count - 1))}
                        onIncrement={() => setPortions((count) => count + 1)}
                    />
                </Row>
                <Row label="baris keranjang">
                    <div className="flex w-105 items-center gap-3 border-y border-border px-5 py-3.5">
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-ui font-semibold">Es Teh Manis</span>
                            <span className="font-mono text-xs text-muted-foreground">Rp6.000 / porsi</span>
                        </div>
                        <QuantityStepper
                            value={portions}
                            label="Es Teh Manis"
                            onDecrement={() => setPortions((count) => Math.max(0, count - 1))}
                            onIncrement={() => setPortions((count) => count + 1)}
                        />
                        <MoneyText
                            value={6000 * portions}
                            prefix={false}
                            className="w-21 text-right text-ui font-semibold"
                        />
                    </div>
                </Row>
            </Section>

            <Section title="SearchSelect" source="baru (belum ada di design) · Base UI Combobox">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Kategori" help="Pilihan tetap, disaring di browser.">
                        <SearchSelect options={categories} defaultValue={categories[0]} name="category" />
                    </Field>
                    <Field label="Bahan utama" help="Cari ke server: GET /_preview/options?q=">
                        <SearchSelect loadOptions={ingredients} name="ingredient" placeholder="Cari bahan…" />
                    </Field>
                    <Field
                        label="Bahan resep"
                        hint={`${picked.length} dipilih`}
                        error={picked.length === 0 ? 'Pilih minimal satu bahan.' : undefined}
                    >
                        <SearchSelect
                            multiple
                            loadOptions={ingredients}
                            value={picked}
                            onValueChange={setPicked}
                            name="ingredients"
                            placeholder="Tambah bahan…"
                        />
                    </Field>
                </div>
            </Section>

            <Section title="Note" source="ui.py UI.note · 03.2, 07.5, 01.3">
                <div className="grid gap-3 sm:grid-cols-2">
                    <Note tone="bad">
                        Email atau kata sandi salah. Periksa lagi, atau minta pemilik mengatur ulang kata sandi.
                    </Note>
                    <Note tone="warn" title="Bahan dipakai 3 resep">
                        Hapus dulu bahan ini dari resep sebelum menghapusnya.
                    </Note>
                    <Note tone="info">Harga baru berlaku untuk order berikutnya.</Note>
                    <Note tone="ok" title="Stok dipotong sekali">
                        Klik ulang atau sinkron ganda tidak memotong stok lagi.
                    </Note>
                </div>
            </Section>

            <Section
                title="FilterBar + DataTable + BulkBar + Pagination"
                source="ui.py table/filter_bar/bulk · 04.1, 04.2"
            >
                <MenuFilters />
                {selection.size > 0 && (
                    <BulkBar
                        count={selection.size}
                        onClear={() => setSelection(new Set())}
                        actions={[
                            { label: 'Aktifkan', icon: <Check />, onClick: () => toast.success('Menu diaktifkan') },
                            { label: 'Nonaktifkan', icon: <Eye />, onClick: () => toast.info('Menu dinonaktifkan') },
                            { label: 'Hapus', icon: <Trash2 />, danger: true, onClick: () => toast.error('Dihapus') },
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
                    rowActions={() => (
                        <>
                            <Button variant="ghost" size="icon-sm" aria-label="Ubah">
                                <Pencil />
                            </Button>
                            <Button variant="danger-ghost" size="icon-sm" aria-label="Hapus">
                                <Trash2 />
                            </Button>
                        </>
                    )}
                />
                <TablePagination paginator={menuPage} />
                <Row label="1.200 baris">
                    <TablePagination paginator={page} className="w-full" />
                </Row>
                <Row label="simple">
                    <TablePagination
                        paginator={{
                            current_page: page.current_page,
                            per_page: page.per_page,
                            from: page.from,
                            to: page.to,
                            next_page_url: page.next_page_url,
                        }}
                        className="w-full"
                    />
                </Row>
                <Row label="load more">
                    <Link href="/_preview/load-more" className="text-label font-semibold text-primary underline">
                        Buka demo LoadMoreList (feed aktivitas)
                    </Link>
                </Row>
            </Section>

            <Section title="EmptyState" source="ui.py UI.empty · 04.3, 02.3">
                <EmptyState
                    title="Tidak ada menu yang cocok"
                    description="Coba kata kunci lain atau hapus filter status untuk melihat semua menu."
                    action={
                        <Button variant="secondary">
                            <X />
                            Hapus filter
                        </Button>
                    }
                />
            </Section>

            <Section
                title="Dialog, AlertDialog, Sheet, Toast"
                source="ui.py dialog/sheet/toast · 04.7, 03.4, 04.4, 04.2"
            >
                <p className="text-sm text-muted-foreground">
                    Buka langsung untuk screenshot: <span className="font-mono">?open=dialog</span>,{' '}
                    <span className="font-mono">?open=alert</span>, <span className="font-mono">?open=sheet</span>.
                </p>
                <Row>
                    <Dialog defaultOpen={open === 'dialog'}>
                        <DialogTrigger render={<Button variant="secondary" />}>Buka shift (dialog)</DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Buka shift</DialogTitle>
                                <DialogDescription>Cabang Dago · Rani Pratiwi</DialogDescription>
                            </DialogHeader>
                            <DialogBody>
                                <Field label="Kas awal di laci" help="Hitung uang di laci sebelum transaksi pertama.">
                                    <MoneyInput size="lg" defaultValue={500000} />
                                </Field>
                            </DialogBody>
                            <DialogFooter>
                                <DialogClose render={<Button variant="secondary" />}>Nanti saja</DialogClose>
                                <Button>
                                    <Check />
                                    Buka shift
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <AlertDialog defaultOpen={open === 'alert'}>
                        <AlertDialogTrigger render={<Button variant="danger-ghost" />}>
                            <Trash2 />
                            Hapus menu (alert)
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogMedia>
                                    <Trash2 />
                                </AlertDialogMedia>
                                <AlertDialogTitle>Hapus Es Teh Manis?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Menu hilang dari POS Cabang Dago. Riwayat order lama tetap tersimpan.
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

                    <Sheet defaultOpen={open === 'sheet'}>
                        <SheetTrigger render={<Button variant="secondary" />}>Tambah menu (sheet)</SheetTrigger>
                        <SheetContent>
                            <SheetHeader>
                                <SheetTitle>Tambah menu</SheetTitle>
                                <SheetDescription>Menu baru langsung tersedia di Cabang Dago.</SheetDescription>
                            </SheetHeader>
                            <SheetBody>
                                <Field label="Nama menu" required>
                                    <Input placeholder="Contoh: Nasi Goreng Kampung" />
                                </Field>
                                <Field label="Harga jual" required>
                                    <MoneyInput name="price" />
                                </Field>
                            </SheetBody>
                            <SheetFooter>
                                <SheetClose render={<Button variant="secondary" />}>Batal</SheetClose>
                                <Button>Simpan menu</Button>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>

                    <Button
                        variant="dark"
                        onClick={() =>
                            toast.success('Harga Nasi Goreng Kampung diperbarui', {
                                description: 'Rp28.000 → Rp30.000. Berlaku untuk order berikutnya.',
                                action: { label: 'Lihat audit', onClick: () => undefined },
                            })
                        }
                    >
                        Toast sukses
                    </Button>
                    <Button variant="secondary" onClick={() => toast.error('Uang kurang Rp5.000')}>
                        Toast error
                    </Button>
                </Row>
            </Section>
        </>
    );
}
