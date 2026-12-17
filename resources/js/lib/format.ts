export function formatNumber(value: number): string {
    return new Intl.NumberFormat('en-GB').format(value);
}

export function formatMoney(cents: number, symbol: string): string {
    return (
        symbol +
        (cents / 100).toLocaleString('en-GB', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    );
}

export function formatDate(value: string): string {
    return value.slice(0, 16).replace('T', ' ');
}

export const profileFieldLabels: Record<string, string> = {
    first_name: 'First name',
    last_name: 'Last name',
    email: 'Email',
    phone: 'Phone',
    birth_date: 'Date of birth (18+)',
    address_line: 'Street, house, apartment',
    city: 'City',
    country: 'Country',
    postal_code: 'Postal code',
};
