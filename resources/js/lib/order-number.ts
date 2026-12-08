export function formatOrderNumber(code: string, number: number): string {
    return `#${code}-${String(number).padStart(4, '0')}`;
}
