import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import Layout from '@/components/ui/layout';
import { BreadcrumbItem } from '@/types';
import { Calendar, Edit, FileText, Package, Trash2, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Pengeluaran', href: '/pengeluaran' },
    { title: 'Lihat Pengeluaran', href: '/pengeluaran/show' },
];

interface ShowProps {
    pengeluaran: {
        id: number;
        tanggal: string;
        kategori: string;
        supplier: string;
        catatan: string;
        input_by: string;
        bukti_foto: string | null;
        bukti_foto_url: string | null;
        total: number;
        items: Array<{
            id: number;
            nama_item: string;
            qty: number | null;
            satuan: string | null;
            harga_satuan: number;
            subtotal: number;
        }>;
        created_at: string;
        updated_at: string;
    };
}

const Show = ({ pengeluaran }: ShowProps) => {
    const [showImageDialog, setShowImageDialog] = useState(false);

    const formatCurrency = (amount: number) => {
        return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    function deletePengeluaran(id: number) {
        if (confirm('Anda yakin menghapus pengeluaran?')) {
            router.delete(`/pengeluaran/${id}`);
        }
    }

    const getBadgeColor = (kategori: string) => {
        const colors: { [key: string]: string } = {
            'Bahan Baku': 'bg-blue-100 text-blue-800 border-blue-200',
            Operasional: 'bg-green-100 text-green-800 border-green-200',
            Peralatan: 'bg-purple-100 text-purple-800 border-purple-200',
            Gaji: 'bg-orange-100 text-orange-800 border-orange-200',
            Lainnya: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[kategori] || colors['Lainnya'];
    };

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Detail Pengeluaran
                                </h2>
                                <p className="text-sm text-gray-500">
                                    ID: {pengeluaran.id}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Link href="/pengeluaran">
                                <Button>Kembali</Button>
                            </Link>
                            <Link href={`/pengeluaran/${pengeluaran.id}/edit`}>
                                <Button>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Button>
                            </Link>
                            <Button
                                variant="destructive"
                                onClick={() =>
                                    deletePengeluaran(pengeluaran.id)
                                }
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                            </Button>
                        </div>
                    </div>

                    <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-100 p-3">
                                        <Calendar className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Tanggal
                                        </p>
                                        <p className="font-semibold text-gray-900">
                                            {formatDate(pengeluaran.tanggal)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-green-100 p-3">
                                        <Package className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Kategori
                                        </p>
                                        <span
                                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBadgeColor(pengeluaran.kategori)}`}
                                        >
                                            {pengeluaran.kategori}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-100 p-3">
                                        <User className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Supplier
                                        </p>
                                        <p className="font-semibold text-gray-900">
                                            {pengeluaran.supplier}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-orange-100 p-3">
                                        <FileText className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Total Items
                                        </p>
                                        <p className="font-semibold text-gray-900">
                                            {pengeluaran.items.length} Item
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2">
                        <Card className="mb-5">
                            <CardHeader>
                                <CardTitle>Detail Item Pengeluaran</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {pengeluaran.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="mb-2 flex items-center gap-2">
                                                        <h4 className="font-semibold text-gray-900">
                                                            {item.nama_item}
                                                        </h4>
                                                    </div>
                                                    <div className="ml-8 space-y-1 text-sm text-gray-600">
                                                        {item.qty !== null && (
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium">
                                                                    Qty:
                                                                </span>
                                                                <span>
                                                                    {item.qty}{' '}
                                                                    {item.satuan ||
                                                                        ''}
                                                                </span>
                                                            </div>
                                                        )}
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium">
                                                                Harga:
                                                            </span>
                                                            <span>
                                                                {formatCurrency(
                                                                    item.harga_satuan,
                                                                )}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-gray-500">
                                                        Subtotal
                                                    </p>
                                                    <p className="text-lg font-bold text-gray-900">
                                                        {formatCurrency(
                                                            item.subtotal,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 border-t pt-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                Total Pengeluaran
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {pengeluaran.items.length} item
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-gray-900">
                                                {formatCurrency(
                                                    pengeluaran.total,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="mb-5">
                        <CardHeader>
                            <CardTitle>Informasi Umum</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="mb-1 text-xs text-gray-500">
                                    Diinput Oleh
                                </p>
                                <div className="flex items-center gap-2">
                                    <div className="rounded-full bg-gray-200 p-2">
                                        <User className="h-4 w-4 text-gray-600" />
                                    </div>
                                    <p className="font-medium text-gray-900">
                                        {pengeluaran.input_by}
                                    </p>
                                </div>
                            </div>

                            {pengeluaran.catatan && (
                                <div>
                                    <p className="mb-1 text-xs text-gray-500">
                                        Catatan
                                    </p>
                                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                                        {pengeluaran.catatan}
                                    </p>
                                </div>
                            )}

                            <div className="border-t pt-4">
                                <div className="space-y-2 text-xs text-gray-500">
                                    <div className="flex items-center justify-between">
                                        <span>Dibuat:</span>
                                        <span className="font-medium text-gray-700">
                                            {formatDateTime(
                                                pengeluaran.created_at,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Diupdate:</span>
                                        <span className="font-medium text-gray-700">
                                            {formatDateTime(
                                                pengeluaran.updated_at,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {pengeluaran.bukti_foto && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Bukti Foto</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div
                                        className="group relative cursor-pointer overflow-hidden rounded-lg border-2 border-gray-200"
                                        onClick={() => setShowImageDialog(true)}
                                    >
                                        <img
                                            src={`/storage/${pengeluaran.bukti_foto}`}
                                            alt="Bukti Pengeluaran"
                                            className="h-48 w-full object-contain"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Bukti Foto Pengeluaran</DialogTitle>
                        <DialogDescription>
                            ID: {pengeluaran.id} - {pengeluaran.supplier}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4">
                        <img
                            src={`/storage/${pengeluaran.bukti_foto}` || ''}
                            alt="Bukti Pengeluaran"
                            className="w-full rounded-lg"
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </Layout>
    );
};

export default Show;
