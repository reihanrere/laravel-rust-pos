export type Role = 'owner' | 'cashier' | 'kitchen';

export interface User {
    name: string;
    initials: string;
    role: Role;
}

export interface Outlet {
    id: string;
    name: string;
}

export interface Shift {
    number: number;
    openedAt: string;
    cashier: string;
}

export interface SharedProps {
    name: string;
    status: string | null;
    auth: { user: User | null };
    outlets: Outlet[];
    activeOutlet: Outlet | null;
    shift: Shift | null;
}

export interface PaginatorLink {
    url: string | null;
    label: string;
    page?: number;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
    path: string;
    links: PaginatorLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

// `simple_paginate`: no total row count, so no last page.
export type SimplePaginator<T> = Omit<Paginator<T>, 'last_page' | 'total' | 'links'>;

// `cursor_paginate`: feeds and infinite scroll.
export interface CursorPaginator<T> {
    data: T[];
    path: string;
    per_page: number;
    next_cursor: string | null;
    next_page_url: string | null;
    prev_cursor: string | null;
    prev_page_url: string | null;
}
