import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { BreadcrumbItem } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { debounce } from 'lodash';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    Eye,
    Loader2,
    Search,
    Wallet,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Transaksi', href: '#' },
    { title: 'Transakasi', href: '/kasir/transaksi' },
];

interface TransactionItem {
    id: number;
    nama_menu: string;
    quantity: number;
    harga: number;
    subtotal: number;
}

interface TransactionType {
    id: number;
    nomor_invoice: string;
    nama_pelanggan: string;
    whatsapp_pelanggan: string;
    metode_pembayaran: string | null;
    subtotal: number;
    discount_percentage: number;
    discount_amount: number;
    total: number;
    paid_amount: number;
    remaining_amount: number;
    status: 'completed' | 'pending';
    is_open_bill: boolean;
    paid_at: string | null;
    created_at: string;
    items: TransactionItem[];
}

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface TransactionsType {
    data: TransactionType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface FiltersType {
    period: string;
    status: string;
}

interface Props {
    transactions: TransactionsType;
    filters: FiltersType;
}

const Transaction = ({ transactions, filters }: Props) => {
    const { flash } = usePage<{
        flash: {
            success?: string;
            error?: string;
        };
    }>().props;
    const [selectedTransaction, setSelectedTransaction] =
        useState<TransactionType | null>(null);
    const [paymentTransaction, setPaymentTransaction] =
        useState<TransactionType | null>(null);

    // Payment Dialog States
    const [metodePembayaran, setMetodePembayaran] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    function handleFilterChange(type: string, value: string) {
        const params: any = {
            period: filters.period,
            status: filters.status,
        };
        params[type] = value;

        router.get('/kasir/transaksi', params, {
            preserveState: true,
            replace: true,
        });
    }

    const handleSearch = useRef(
        debounce((query: string) => {
            router.get(
                '/kasir/transaksi',
                {
                    search: query,
                    period: filters.period,
                    status: filters.status,
                },
                { preserveState: true, replace: true },
            );
        }, 500),
    ).current;

    function onSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
        const query = e.target.value;
        handleSearch(query);
    }

    function formatCurrency(amount: number): string {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    }

    // Payment Dialog Handlers
    function handlePaymentSubmit(e: FormEvent) {
        e.preventDefault();

        if (!paymentTransaction) return;

        if (!metodePembayaran) {
            setError('Pilih metode pembayaran');
            return;
        }

        setIsSubmitting(true);
        setError('');

        router.post(
            `/kasir/open-bill/${paymentTransaction.id}/pay`,
            {
                paid_amount: paymentTransaction.remaining_amount,
                metode_pembayaran: metodePembayaran,
            },
            {
                onSuccess: () => {
                    setPaymentTransaction(null);
                    setMetodePembayaran('');
                },
                onError: (errors) => {
                    setError(
                        errors.message ||
                            'Terjadi kesalahan saat memproses pembayaran',
                    );
                },
                onFinish: () => {
                    setIsSubmitting(false);
                },
            },
        );
    }

    function handlePaymentClose() {
        if (!isSubmitting) {
            setPaymentTransaction(null);
            setMetodePembayaran('');
            setError('');
        }
    }

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/*List Pesanan/Transaksi */}
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        {/*Search*/}
                        <div className="relative md:flex-1">
                            <Input
                                id="search"
                                className="peer ps-9"
                                placeholder="Cari invoice atau nama..."
                                type="search"
                                onChange={onSearchChange}
                            />
                            <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 peer-disabled:opacity-50">
                                <Search size={16} aria-hidden="true" />
                            </div>
                        </div>

                        {/*Filter waktu*/}
                        <Select
                            value={filters.period}
                            onValueChange={(value) =>
                                handleFilterChange('period', value)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Periode" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="today">Hari Ini</SelectItem>
                                <SelectItem value="week">Minggu Ini</SelectItem>
                                <SelectItem value="month">Bulan Ini</SelectItem>
                                <SelectItem value="all">Semua</SelectItem>
                            </SelectContent>
                        </Select>
                        {/*Filter Status Pembayaran*/}
                        <Select
                            value={filters.status}
                            onValueChange={(value) =>
                                handleFilterChange('status', value)
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua</SelectItem>
                                <SelectItem value="completed">Lunas</SelectItem>
                                <SelectItem value="pending">
                                    Open Bill
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/*Tabel List */}
                    <Card>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>No</TableHead>
                                        <TableHead>Invoice</TableHead>
                                        <TableHead>Pelanggan</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactions.data?.map(
                                        (transaction, index) => (
                                            <TableRow key={transaction.id}>
                                                <TableCell>
                                                    {transactions.from + index}
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    {transaction.nomor_invoice}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-semibold">
                                                        {
                                                            transaction.nama_pelanggan
                                                        }
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {formatCurrency(
                                                        transaction.total,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {transaction.status ===
                                                    'completed' ? (
                                                        <Badge className="bg-green-500">
                                                            Lunas
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-yellow-500">
                                                            Open Bill
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {transaction.created_at}
                                                </TableCell>
                                                <TableCell className="flex flex-wrap items-center gap-2">
                                                    <Button
                                                        onClick={() =>
                                                            setSelectedTransaction(
                                                                transaction,
                                                            )
                                                        }
                                                        size="sm"
                                                        variant="outline"
                                                    >
                                                        <Eye size={16} />
                                                    </Button>
                                                    {transaction.is_open_bill && (
                                                        <Button
                                                            onClick={() =>
                                                                setPaymentTransaction(
                                                                    transaction,
                                                                )
                                                            }
                                                            size="sm"
                                                        >
                                                            <Wallet
                                                                size={16}
                                                                className="mr-1"
                                                            />
                                                            Bayar
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ),
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Detail Dialog */}
            <Dialog
                open={!!selectedTransaction}
                onOpenChange={() => setSelectedTransaction(null)}
            >
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Detail Transaksi</DialogTitle>
                    </DialogHeader>

                    {selectedTransaction && (
                        <div className="space-y-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Invoice
                                    </p>
                                    <p className="text-xl font-bold">
                                        {selectedTransaction.nomor_invoice}
                                    </p>
                                </div>
                                {selectedTransaction.status === 'completed' ? (
                                    <Badge className="bg-green-500">
                                        <CheckCircle className="mr-1 h-4 w-4" />
                                        Lunas
                                    </Badge>
                                ) : (
                                    <Badge className="bg-yellow-500">
                                        <Clock className="mr-1 h-4 w-4" />
                                        Open Bill
                                    </Badge>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Pelanggan
                                    </p>
                                    <p className="font-semibold">
                                        {selectedTransaction.nama_pelanggan}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        WhatsApp
                                    </p>
                                    <p className="font-semibold">
                                        {selectedTransaction.whatsapp_pelanggan ||
                                            '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Tanggal
                                    </p>
                                    <p className="font-semibold">
                                        {selectedTransaction.created_at}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">
                                        Metode Pembayaran
                                    </p>
                                    <p className="font-semibold uppercase">
                                        {selectedTransaction.metode_pembayaran ||
                                            '-'}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 font-semibold">
                                    Item Pesanan
                                </h3>
                                <div className="space-y-2">
                                    {selectedTransaction.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between rounded-lg bg-muted p-3"
                                        >
                                            <div className="flex-1">
                                                <p className="font-medium">
                                                    {item.nama_menu}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {formatCurrency(item.harga)}{' '}
                                                    × {item.quantity}
                                                </p>
                                            </div>
                                            <p className="font-semibold">
                                                {formatCurrency(item.subtotal)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3 border-t pt-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Subtotal
                                    </span>
                                    <span className="font-medium">
                                        {formatCurrency(
                                            selectedTransaction.subtotal,
                                        )}
                                    </span>
                                </div>

                                {selectedTransaction.discount_percentage >
                                    0 && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            Diskon (
                                            {
                                                selectedTransaction.discount_percentage
                                            }
                                            %)
                                        </span>
                                        <span className="font-medium text-red-600">
                                            -
                                            {formatCurrency(
                                                selectedTransaction.discount_amount,
                                            )}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between border-t pt-3">
                                    <span className="text-lg font-semibold">
                                        Total
                                    </span>
                                    <span className="text-2xl font-bold">
                                        {formatCurrency(
                                            selectedTransaction.total,
                                        )}
                                    </span>
                                </div>

                                {selectedTransaction.is_open_bill && (
                                    <>
                                        <div className="flex items-center justify-between border-t pt-3">
                                            <span className="text-muted-foreground">
                                                Terbayar
                                            </span>
                                            <span className="font-semibold text-green-600">
                                                {formatCurrency(
                                                    selectedTransaction.paid_amount,
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">
                                                Sisa Tagihan
                                            </span>
                                            <span className="text-xl font-bold text-orange-600">
                                                {formatCurrency(
                                                    selectedTransaction.remaining_amount,
                                                )}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>
                            {selectedTransaction.is_open_bill && (
                                <div className="border-t pt-4">
                                    <Button
                                        onClick={() => {
                                            setPaymentTransaction(
                                                selectedTransaction,
                                            );
                                            setSelectedTransaction(null);
                                        }}
                                        className="w-full"
                                    >
                                        <Wallet size={16} className="mr-2" />
                                        Bayar Sekarang
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Payment Dialog */}
            <Dialog
                open={!!paymentTransaction}
                onOpenChange={handlePaymentClose}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Pembayaran Open Bill</DialogTitle>
                        <DialogDescription>
                            Lakukan pembayaran untuk invoice{' '}
                            <span className="font-semibold">
                                {paymentTransaction?.nomor_invoice}
                            </span>
                        </DialogDescription>
                    </DialogHeader>

                    {paymentTransaction && (
                        <form
                            onSubmit={handlePaymentSubmit}
                            className="space-y-4"
                        >
                            {/* Info Pelanggan */}
                            <div className="rounded-lg bg-muted p-4">
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Pelanggan
                                    </span>
                                    <span className="font-semibold">
                                        {paymentTransaction.nama_pelanggan}
                                    </span>
                                </div>
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Total Tagihan
                                    </span>
                                    <span className="font-semibold">
                                        {formatCurrency(
                                            paymentTransaction.total,
                                        )}
                                    </span>
                                </div>
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Sudah Dibayar
                                    </span>
                                    <span className="font-semibold text-green-600">
                                        {formatCurrency(
                                            paymentTransaction.paid_amount,
                                        )}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-t pt-2">
                                    <span className="font-semibold">
                                        Sisa Tagihan
                                    </span>
                                    <span className="text-lg font-bold text-orange-600">
                                        {formatCurrency(
                                            paymentTransaction.remaining_amount,
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Konfirmasi Pembayaran Lunas */}
                            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                                <div className="mb-2 flex items-center gap-2">
                                    <CheckCircle
                                        className="text-green-600"
                                        size={20}
                                    />
                                    <span className="font-semibold text-green-900">
                                        Pembayaran Lunas
                                    </span>
                                </div>
                                <p className="text-sm text-green-700">
                                    Transaksi ini akan dibayar lunas sebesar{' '}
                                    <span className="font-bold">
                                        {formatCurrency(
                                            paymentTransaction.remaining_amount,
                                        )}
                                    </span>
                                </p>
                            </div>

                            {/* Metode Pembayaran */}
                            <div className="space-y-2">
                                <Label htmlFor="metode_pembayaran">
                                    Metode Pembayaran
                                </Label>
                                <Select
                                    value={metodePembayaran}
                                    onValueChange={setMetodePembayaran}
                                    disabled={isSubmitting}
                                >
                                    <SelectTrigger id="metode_pembayaran">
                                        <SelectValue placeholder="Pilih metode pembayaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash">
                                            Cash
                                        </SelectItem>
                                        <SelectItem value="qris">
                                            QRIS
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Footer Buttons */}
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handlePaymentClose}
                                    disabled={isSubmitting}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Bayar Lunas
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </Layout>
    );
};

export default Transaction;
