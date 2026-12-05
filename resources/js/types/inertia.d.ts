import '@inertiajs/core';
import type { SharedProps } from '@/types';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: SharedProps;
        flashDataType: {
            toast?: { type: 'success' | 'error' | 'info' | 'warning'; title: string; description?: string };
        };
    }
}
