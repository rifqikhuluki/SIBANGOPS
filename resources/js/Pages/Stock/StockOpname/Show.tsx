import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { BreadcrumbItem } from '@/types';
import { Link } from '@inertiajs/react';
import { JSX } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Stok', href: '' },
    { title: 'Stock Opname', href: '/stok-opname' },
    { title: 'Lihat Opname', href: '/stok-opname/show' },
];

interface OpnameDetail {
    id: number;
    nama_bahan: string;
    kategori: string;
    satuan: string;
    stok_sebelum: number;
    stok_saat_ini: number;
    selisih: number;
    percentage_change?: number;
    is_significant_difference?: boolean;
}

interface StockOpname {
    id: number;
    opname_date: string;
    shift: string;
    nama_karyawan: string;
    notes?: string;
    status: string;
}

interface Summary {
    total_items: number;
    items_with_difference: number;
}

interface ShowProps {
    opname: StockOpname;
    details: OpnameDetail[];
    summary: Summary;
}

const Show = ({ opname, details = [], summary }: ShowProps) => {
    const formatNumber = (value: number): string => {
        return new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(value);
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const getStatusBadge = (status: string): JSX.Element => {
        return status === 'completed' ? (
            <Badge className="bg-green-500">Completed</Badge>
        ) : (
            <Badge className="bg-red-500">Draft</Badge>
        );
    };
    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5 flex items-center justify-between">
                        <div className="text-xl font-semibold">
                            Detail Stock Opname
                        </div>
                    </div>

                    {/* Header Info */}
                    <Card className="mb-5">
                        <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
                            <div>
                                <Label className="text-muted-foreground">
                                    Tanggal Opname
                                </Label>
                                <div className="mt-1 text-base">
                                    {formatDate(opname.opname_date)}
                                </div>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">
                                    Nama Karyawan
                                </Label>
                                <div className="mt-1 text-base">
                                    {opname.nama_karyawan || '-'}
                                </div>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">
                                    Shift
                                </Label>
                                <div className="mt-1 text-base">
                                    {opname.shift || '-'}
                                </div>
                            </div>
                            <div>
                                <Label className="text-muted-foreground">
                                    Status
                                </Label>
                                <div className="mt-1">
                                    <span>{getStatusBadge(opname.status)}</span>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <Label className="text-muted-foreground">
                                    Catatan
                                </Label>
                                <div className="mt-1 text-base whitespace-pre-wrap">
                                    {opname.notes?.trim() ? opname.notes : '—'}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Summary */}
                    <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Card>
                            <CardContent className="p-6">
                                <div className="text-sm text-muted-foreground">
                                    Total Item
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                    {summary?.total_items ?? details.length}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-6">
                                <div className="text-sm text-muted-foreground">
                                    Item dengan Selisih
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                    {summary?.items_with_difference ??
                                        details.filter(
                                            (d) => (d.selisih || 0) !== 0,
                                        ).length}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-6">
                                <div className="text-sm text-muted-foreground">
                                    Status
                                </div>
                                <div className="mt-2">
                                    <span>{getStatusBadge(opname.status)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Tabel Detail */}
                    <Card>
                        <CardContent className="p-6">
                            <Table className="mb-4">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nama Item</TableHead>
                                        <TableHead>Kategori</TableHead>
                                        <TableHead>Satuan</TableHead>
                                        <TableHead className="text-right">
                                            Stok Sebelum
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Stok Saat Ini
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Selisih
                                        </TableHead>
                                        <TableHead className="text-right">
                                            % Perubahan
                                        </TableHead>
                                        <TableHead className="text-center">
                                            Signifikan
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {details.map((item, idx) => {
                                        const selisih = Number(
                                            item.selisih ?? 0,
                                        );
                                        const selisihClass =
                                            selisih > 0
                                                ? 'font-semibold text-green-600'
                                                : selisih < 0
                                                  ? 'font-semibold text-red-600'
                                                  : '';
                                        return (
                                            <TableRow key={`${item.id}-${idx}`}>
                                                <TableCell>
                                                    {item.nama_bahan}
                                                </TableCell>
                                                <TableCell>
                                                    {item.kategori}
                                                </TableCell>
                                                <TableCell>
                                                    {item.satuan}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {formatNumber(
                                                        item.stok_sebelum,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {formatNumber(
                                                        item.stok_saat_ini,
                                                    )}
                                                </TableCell>
                                                <TableCell
                                                    className={`text-right ${selisihClass}`}
                                                >
                                                    {selisih > 0 ? '+' : ''}
                                                    {formatNumber(selisih)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {typeof item.percentage_change ===
                                                    'number'
                                                        ? `${formatNumber(item.percentage_change)}%`
                                                        : '—'}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {item.is_significant_difference ? (
                                                        <Badge className="bg-red-500">
                                                            Ya
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-green-500">
                                                            Tidak
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                    {(!details || details.length === 0) && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="py-8 text-center text-sm text-muted-foreground"
                                            >
                                                Belum ada detail untuk opname
                                                ini.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                            <div className="flex justify-end gap-3">
                                <Button asChild>
                                    <Link href="/stok-opname">Kembali</Link>
                                </Button>
                                {opname.status === 'draft' && (
                                    <Button asChild>
                                        <Link
                                            href={`/stok-opname/${opname.id}/edit`}
                                        >
                                            Edit
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
};

export default Show;
