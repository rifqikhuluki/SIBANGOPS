import { Card, CardContent } from '@/components/ui/card';
import { Head } from '@inertiajs/react';
import { Calendar, FileText, User2 } from 'lucide-react';

interface InvoiceItem {
    nama_menu: string;
    quantity: number;
    harga: number;
    subtotal: number;
}

interface Transaction {
    id: number;
    nomor_invoice: string;
    nama_pelanggan: string;
    metode_pembayaran: string;
    subtotal: number;
    discount_percentage: number;
    discount_amount: number;
    total: number;
    paid_amount: number;
    remaining_amount: number;
    status: string;
    is_open_bill: boolean;
    paid_at?: string;
    created_at: string;
    items: InvoiceItem[];
}

interface Props {
    transaction: Transaction;
}

const Show = ({ transaction }: Props) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <>
            <Head title={`Invoice ${transaction.nomor_invoice}`} />

            <div className="relative min-h-screen overflow-hidden bg-white py-4 sm:py-12">
                {/* Decorative Orange Accents */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    {/* Top Right Circle */}
                    <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-orange-500/10 sm:h-96 sm:w-96 md:-top-40 md:-right-40 md:h-[500px] md:w-[500px]" />

                    {/* Bottom Left Circle */}
                    <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-amber-500/8 sm:h-96 sm:w-96 md:-bottom-40 md:-left-40 md:h-[500px] md:w-[500px]" />

                    {/* Center Right Wave */}
                    <div className="absolute top-1/4 right-0 h-32 w-32 rounded-full bg-orange-400/5 blur-3xl sm:h-48 sm:w-48 md:h-64 md:w-64" />

                    {/* Small accent dots */}
                    <div className="absolute top-20 left-1/4 h-2 w-2 rounded-full bg-orange-500/30 sm:h-3 sm:w-3" />
                    <div className="absolute right-1/3 bottom-32 h-1.5 w-1.5 rounded-full bg-amber-500/40 sm:h-2 sm:w-2" />
                </div>

                <div className="relative z-10 mx-auto max-w-3xl px-3 sm:px-4">
                    <Card className="overflow-hidden shadow-lg">
                        <CardContent className="p-4 sm:p-8 md:p-12">
                            {/* Header dengan Logo */}
                            <div className="mb-6 text-center sm:mb-8">
                                <div className="mb-3 flex justify-center sm:mb-4">
                                    <img
                                        src="/storage/logo-kedai.png"
                                        alt="Kedai Kopi Bangsa Logo"
                                        className="h-16 w-auto object-contain sm:h-20 md:h-24"
                                    />
                                </div>
                                <h1 className="mb-1 text-lg font-black text-green-950 sm:mb-2 sm:text-xl md:text-2xl">
                                    KEDAI KOPI BANGSA
                                </h1>
                                <p className="px-2 text-xs text-gray-600 sm:text-sm">
                                    Jl. Tlogo Joyo No.34, Tlogomas, Kec.
                                    Lowokwaru, Kota Malang, Jawa Timur 65144
                                </p>
                            </div>

                            {/* Info Section  */}
                            <div className="mb-6 rounded-lg bg-gray-50 p-3 sm:mb-8 sm:p-4 md:p-6">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 md:gap-6">
                                    <div className="flex items-start gap-3">
                                        <Calendar className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-900 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-600 sm:text-sm">
                                                Dibeli Pada
                                            </p>
                                            <p className="text-xs font-bold break-words text-gray-900 sm:text-sm">
                                                {transaction.created_at}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <User2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-900 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-600 sm:text-sm">
                                                Pelanggan
                                            </p>
                                            <p className="text-xs font-bold break-words text-gray-900 sm:text-sm">
                                                {transaction.nama_pelanggan}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <FileText className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-900 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-gray-600 sm:text-sm">
                                                No. Invoice
                                            </p>
                                            <p className="text-xs font-bold break-words text-gray-900 sm:text-sm">
                                                {transaction.nomor_invoice}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Items List */}
                            <div className="mb-4 space-y-3 sm:mb-6 sm:space-y-4">
                                {transaction.items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col gap-2 border-b border-gray-100 pb-3 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-gray-900 sm:text-base md:text-lg">
                                                {item.nama_menu}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end sm:gap-8 md:gap-12">
                                            <span className="text-xs font-light text-gray-700 sm:text-sm">
                                                {formatCurrency(item.harga)} ×{' '}
                                                {item.quantity}
                                            </span>
                                            <span className="w-20 text-right text-sm font-medium text-gray-900 sm:w-24 sm:text-base md:text-lg">
                                                {formatCurrency(item.subtotal)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Summary */}
                            <div className="border-t pt-3 sm:pt-4">
                                <div className="mb-2 flex justify-between text-xs sm:text-sm">
                                    <p className="text-gray-600">Subtotal</p>
                                    <p className="font-medium">
                                        {formatCurrency(transaction.subtotal)}
                                    </p>
                                </div>

                                {/* Discount */}
                                {transaction.discount_percentage > 0 && (
                                    <div className="mb-2 flex justify-between text-xs sm:text-sm">
                                        <p className="text-green-600">
                                            Diskon (
                                            {transaction.discount_percentage}%)
                                        </p>
                                        <p className="font-medium text-green-600">
                                            -{' '}
                                            {formatCurrency(
                                                transaction.discount_amount,
                                            )}
                                        </p>
                                    </div>
                                )}

                                {transaction.is_open_bill && (
                                    <>
                                        <div className="mb-2 flex justify-between text-xs sm:text-sm">
                                            <p className="text-gray-600">
                                                Dibayar
                                            </p>
                                            <p className="font-medium text-green-600">
                                                {formatCurrency(
                                                    transaction.paid_amount,
                                                )}
                                            </p>
                                        </div>
                                        <div className="mb-3 flex justify-between text-xs sm:text-sm">
                                            <p className="font-semibold text-orange-600">
                                                Sisa Tagihan
                                            </p>
                                            <p className="font-bold text-orange-600">
                                                {formatCurrency(
                                                    transaction.remaining_amount,
                                                )}
                                            </p>
                                        </div>
                                    </>
                                )}

                                <div className="mb-6 rounded-lg border-2 border-gray-200 bg-white p-4 sm:mb-8 sm:p-5 md:p-6">
                                    <div className="flex items-center justify-between">
                                        <span className="text-lg font-bold text-gray-900 sm:text-xl md:text-2xl">
                                            Total
                                        </span>
                                        <span className="text-lg font-bold text-gray-900 sm:text-xl md:text-2xl">
                                            {formatCurrency(transaction.total)}
                                        </span>
                                    </div>
                                </div>

                                {/* Payment Status */}
                                <div className="text-center">
                                    {transaction.metode_pembayaran ? (
                                        <p className="mb-2 text-base font-semibold text-orange-600 sm:text-lg md:text-xl">
                                            {transaction.metode_pembayaran}
                                        </p>
                                    ) : (
                                        <p className="mb-2 text-xs text-orange-600 sm:text-sm">
                                            Metode pembayaran belum dipilih
                                        </p>
                                    )}
                                    <p className="text-2xl font-bold text-orange-600 sm:text-3xl md:text-4xl">
                                        Rp. {formatCurrency(transaction.total)}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
};

export default Show;
