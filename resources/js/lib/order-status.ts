export type OrderStatus = 'pending' | 'paid' | 'cancelled';

export const orderStatusBadges = {
    paid: { label: 'Lunas', tone: 'ok' },
    pending: { label: 'Menunggu', tone: 'warn' },
    cancelled: { label: 'Dibatalkan', tone: 'muted' },
} as const;
