import type { Paginator } from '@/types';

// Sample rows copied from frame 04.1 (personal-docs/design/generator/p_menu.py) for the dev preview only.
export interface MenuRow {
    id: string;
    name: string;
    outlets: number;
    price: number;
    active: boolean;
    soldLastWeek: number;
    updatedAt: string;
}

export const menuRows: MenuRow[] = [
    ['Air Mineral', 1, 5000, 142, '2 Des'],
    ['Ayam Bakar Madu', 2, 32000, 88, '28 Nov'],
    ['Ayam Penyet Sambal Ijo', 1, 30000, 96, '28 Nov'],
    ['Es Jeruk', 1, 9000, 131, '1 Des'],
    ['Es Teh Manis', 2, 6000, 402, '1 Des'],
    ['Gado-gado', 1, 22000, 41, '20 Nov'],
    ['Kerupuk Udang', 2, 5000, 318, '20 Nov'],
    ['Kopi Susu Gula Aren', 1, 18000, 175, '4 Des'],
    ['Mie Goreng Jawa', 1, 26000, 109, '28 Nov'],
    ['Nasi Goreng Kampung', 2, 28000, 312, '6 Des'],
].map(([name, outlets, price, soldLastWeek, updatedAt], index) => ({
    id: `menu-${index + 1}`,
    name: name as string,
    outlets: outlets as number,
    price: price as number,
    active: true,
    soldLastWeek: soldLastWeek as number,
    updatedAt: updatedAt as string,
}));

export const menuPage: Paginator<MenuRow> = {
    data: menuRows,
    current_page: 1,
    last_page: 2,
    per_page: 10,
    from: 1,
    to: 10,
    total: 16,
    path: '/_preview',
    prev_page_url: null,
    next_page_url: '/_preview?page=2',
    links: [
        { url: null, label: '&laquo; Previous', active: false },
        { url: '/_preview?page=1', label: '1', page: 1, active: true },
        { url: '/_preview?page=2', label: '2', page: 2, active: false },
        { url: '/_preview?page=2', label: 'Next &raquo;', page: 2, active: false },
    ],
};

// Page metadata for a 1.200-row list, driven by `?page=` and `?per_page=` so the pagination demo navigates.
export function demoPage(page: number, perPage: number, total = 1200): Omit<Paginator<never>, 'data' | 'links'> {
    const last = Math.ceil(total / perPage);
    const current = Math.min(Math.max(page, 1), last);
    const from = (current - 1) * perPage + 1;

    return {
        current_page: current,
        last_page: last,
        per_page: perPage,
        from,
        to: Math.min(from + perPage - 1, total),
        total,
        path: '/_preview',
        prev_page_url: current > 1 ? `/_preview?page=${current - 1}` : null,
        next_page_url: current < last ? `/_preview?page=${current + 1}` : null,
    };
}
