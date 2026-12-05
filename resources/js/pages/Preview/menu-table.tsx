import { FilterBar, FilterChip } from '@/components/filter-bar';
import type { DataTableColumn } from '@/components/data-table';
import { MoneyText } from '@/components/money-text';
import { Switch } from '@/components/ui/switch';

import type { MenuRow } from './fixtures';

// The menu table of frames 04.1/04.2, shared by the component gallery and the Menu replica.
export const menuColumns: DataTableColumn<MenuRow>[] = [
    {
        key: 'name',
        header: 'Nama menu',
        sortable: true,
        cell: (row) => (
            <div className="flex min-w-40 flex-col gap-px">
                <span className="font-semibold">{row.name}</span>
                <span className="text-xs text-muted-foreground">Katalog · dijual di {row.outlets} outlet</span>
            </div>
        ),
    },
    {
        key: 'price',
        header: 'Harga jual',
        align: 'right',
        width: 120,
        sortable: true,
        cell: (row) => <MoneyText value={row.price} prefix={false} className="font-medium" />,
    },
    {
        key: 'active',
        header: 'Ketersediaan',
        width: 150,
        cell: (row) => (
            <label className="flex items-center gap-2 text-label font-medium text-subtle-foreground">
                <Switch defaultChecked={row.active} />
                Dijual
            </label>
        ),
    },
    {
        key: 'sold',
        header: 'Terjual 7 hari',
        align: 'right',
        width: 120,
        hideBelow: 'md',
        cell: (row) => <span className="font-mono font-medium tabular-nums">{row.soldLastWeek}</span>,
    },
    {
        key: 'updated',
        header: 'Diubah',
        width: 90,
        hideBelow: 'lg',
        cell: (row) => <span className="font-mono font-medium">{row.updatedAt}</span>,
    },
];

export function MenuFilters() {
    return (
        <FilterBar search={{ placeholder: 'Cari nama menu' }}>
            <FilterChip
                label="Status"
                param="status"
                options={[
                    { value: '', label: 'Semua' },
                    { value: 'active', label: 'Aktif' },
                    { value: 'inactive', label: 'Nonaktif' },
                ]}
            />
            <FilterChip
                label="Harga"
                param="price"
                options={[
                    { value: '', label: 'Semua' },
                    { value: 'lt20', label: '< Rp20.000' },
                    { value: 'gte20', label: '≥ Rp20.000' },
                ]}
            />
            <FilterChip
                label="Urutkan"
                param="order"
                clearable={false}
                defaultValue="name"
                options={[
                    { value: 'name', label: 'Nama A–Z' },
                    { value: 'price', label: 'Harga termurah' },
                    { value: 'sold', label: 'Terlaris' },
                ]}
            />
        </FilterBar>
    );
}
