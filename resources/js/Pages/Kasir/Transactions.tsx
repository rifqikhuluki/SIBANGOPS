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
    const [successTransaction, setSuccessTransaction] =
        useState<TransactionType | null>(null);

    // Payment Dialog States
    const [metodePembayaran, setMetodePembayaran] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    // WhatsApp Dialog States
    const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);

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
                    // Buat object transaksi yang sudah lunas
                    const completedTransaction = {
                        ...paymentTransaction,
                        status: 'completed' as 'completed' | 'pending',
                        is_open_bill: false,
                        metode_pembayaran: metodePembayaran,
                        paid_amount: paymentTransaction.total,
                        remaining_amount: 0,
                    };

                    // Tutup dialog pembayaran
                    setPaymentTransaction(null);
                    setMetodePembayaran('');

                    // Tampilkan dialog success
                    setSuccessTransaction(completedTransaction);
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

    async function handleSendWhatsApp() {
        if (!successTransaction) return;

        setIsSendingWhatsApp(true);
        try {
            const response = await fetch(
                `/kasir/transaksi/${successTransaction.id}/send-whatsapp`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                },
            );

            const data = await response.json();

            if (data.success && data.data?.whatsapp_url) {
                window.open(data.data.whatsapp_url, '_blank');
                toast.success('Invoice Terkirim');
                setSuccessTransaction(null);
            } else {
                toast.error(data.message || 'Gagal mengirim WhatsApp');
            }
        } catch (error) {
            toast.error('Terjadi kesalahan saat mengirim WhatsApp');
            console.error(error);
        } finally {
            setIsSendingWhatsApp(false);
        }
    }

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/*List Pesanan/Transaksi */}
                <div className="rounded border p-6 shadow-xl">
                    <h2 className="mb-3 text-lg font-semibold">List Pesanan</h2>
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

            {/* Success Payment Dialog with WhatsApp */}
            <Dialog
                open={!!successTransaction}
                onOpenChange={() => setSuccessTransaction(null)}
            >
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-green-600">
                            <CheckCircle size={24} />
                            Pembayaran Berhasil!
                        </DialogTitle>
                        <DialogDescription>
                            Transaksi telah dibayar lunas
                        </DialogDescription>
                    </DialogHeader>

                    {successTransaction && (
                        <div className="space-y-4">
                            {/* Success Info */}
                            <div className="rounded-lg bg-green-50 p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-sm text-green-700">
                                        Invoice
                                    </span>
                                    <span className="font-bold text-green-900">
                                        {successTransaction.nomor_invoice}
                                    </span>
                                </div>
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-sm text-green-700">
                                        Pelanggan
                                    </span>
                                    <span className="font-semibold text-green-900">
                                        {successTransaction.nama_pelanggan}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-green-200 pt-3">
                                    <span className="font-semibold text-green-700">
                                        Total Dibayar
                                    </span>
                                    <span className="text-xl font-bold text-green-900">
                                        {formatCurrency(
                                            successTransaction.total,
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* WhatsApp Section */}
                            {successTransaction.whatsapp_pelanggan ? (
                                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                                    <div className="mb-2 flex items-center gap-2">
                                        <div className="rounded-full bg-green-500 p-1">
                                            <svg
                                                className="h-4 w-4 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                            </svg>
                                        </div>
                                        <span className="font-semibold text-blue-900">
                                            Kirim Nota via WhatsApp
                                        </span>
                                    </div>
                                    <p className="text-sm text-blue-700">
                                        Kirim nota pembayaran ke pelanggan
                                        melalui WhatsApp{' '}
                                        <span className="font-semibold">
                                            {
                                                successTransaction.whatsapp_pelanggan
                                            }
                                        </span>
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <AlertCircle size={16} />
                                        <span className="text-sm">
                                            Nomor WhatsApp tidak tersedia
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Footer Buttons */}
                            <DialogFooter className="flex-col gap-2 sm:flex-row">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setSuccessTransaction(null)}
                                    className="w-full sm:w-auto"
                                    disabled={isSendingWhatsApp}
                                >
                                    Tutup
                                </Button>
                                {successTransaction.whatsapp_pelanggan && (
                                    <Button
                                        type="button"
                                        onClick={handleSendWhatsApp}
                                        disabled={isSendingWhatsApp}
                                        className="w-full bg-green-600 hover:bg-green-700 sm:w-auto"
                                    >
                                        {isSendingWhatsApp ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Membuka WhatsApp...
                                            </>
                                        ) : (
                                            <>
                                                <svg
                                                    className="mr-2 h-4 w-4"
                                                    fill="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                                </svg>
                                                Kirim via WhatsApp
                                            </>
                                        )}
                                    </Button>
                                )}
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </Layout>
    );
};

export default Transaction;
