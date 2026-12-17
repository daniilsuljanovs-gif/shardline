import { usePage } from '@inertiajs/react';
import Pagination from '@/components/pagination';
import TransactionsTable from '@/components/transactions-table';
import type { Transaction } from '@/components/transactions-table';
import { formatNumber } from '@/lib/format';
import type { Paginated } from '@/types';
import PageHead from '@/components/page-head';

export default function Wallet({
    balance,
    transactions,
}: {
    balance: number;
    transactions: Paginated<Transaction>;
}) {
    const { site } = usePage().props;

    return (
        <>
            <PageHead
                title="Balance history"
                description="History of your in-game balance: top-ups, rewards earned in play and hangar purchases."
            />
            <p className="mb-4 text-muted-foreground">
                Current balance:{' '}
                <strong className="text-foreground">
                    {formatNumber(balance)} {site.coin.name}
                </strong>
                . Every change of your balance is listed below.
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
                <strong className="text-foreground">Purchased</strong>:{' '}
                {site.coin.name} bought with a payment, listed with their
                invoices under Payments.{' '}
                <strong className="text-foreground">Earned in play</strong>:
                run, ship level, mission, achievement and season rewards. They
                are not paid for, so they have no invoice and cannot be
                refunded, cashed out or transferred.{' '}
                <strong className="text-foreground">Spent</strong>: items bought
                in the hangar.
            </p>
            <TransactionsTable rows={transactions.data} />
            <Pagination page={transactions} />
        </>
    );
}

Wallet.layout = { title: 'Balance history' };
