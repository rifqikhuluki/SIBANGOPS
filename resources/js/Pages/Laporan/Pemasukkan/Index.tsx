import IndexPagination from '@/components/index-menu-pagination';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { router } from '@inertiajs/react';
import { Search, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Laporan', href: '' },
    { title: 'Laporan Pemasukan', href: '/laporan-pemasukkan' },
];

interface Summary {
    total: number;
    totalTransaksi: number;
    rataRata: number;
    perubahan: number;
    hariTertinggi: {
        tanggal: string;
        total: number;
    };
}

interface MetodeData {
    name: string;
    value: number;
    total: number;
    transaksi: number;
    color: string;
}

interface TrendData {
    tanggal: string;
    total: number;
}

interface ProdukData {
    nama: string;
    qty: number;
    nilai: number;
}

interface Penjualan {
    id: number;
    invoice: string;
    tanggal: string;
    pelanggan: string;
    items: string;
    jumlah_item: number;
    metode_pembayaran: string;
    total: number;
    kasir: string;
}

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface PaginatedPenjualan {
    data: Penjualan[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface Filters {
    bulan: string;
    tahun: string;
    metode: string;
    search?: string;
}

interface Props {
    summary: Summary;
    metodeData: MetodeData[];
    trendData: TrendData[];
    produkData: ProdukData[];
    penjualan: PaginatedPenjualan;
    metodeList: string[];
    filters?: Filters;
}

const Index = ({
    summary,
    metodeData,
    trendData,
    produkData,
    penjualan,
    metodeList,
    filters,
}: Props) => {
    const [searchQuery, setSearchQuery] = useState(filters?.search ?? '');
    const [selectedMetode, setSelectedMetode] = useState(
        filters?.metode ?? 'semua',
    );
    const [selectedBulan, setSelectedBulan] = useState(
        filters?.bulan ? parseInt(filters.bulan) : new Date().getMonth() + 1,
    );
    const [selectedTahun, setSelectedTahun] = useState(
        filters?.tahun ? parseInt(filters.tahun) : new Date().getFullYear(),
    );

    //generate 3 tahun terakhir
    const tahunOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = 0; i < 3; i++) {
            years.push(currentYear - i);
        }
        return years;
    }, []);

    // Auto search with debounce
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery !== (filters?.search ?? '')) {
                router.get(
                    '/laporan-pemasukkan',
                    {
                        bulan: selectedBulan,
                        tahun: selectedTahun,
                        search: searchQuery,
                        metode: selectedMetode,
                    },
                    {
                        preserveState: true,
                        preserveScroll: true,
                    },
                );
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    const formatRupiah = (num: number): string => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(num);
    };

    const handleFilter = () => {
        router.get(
            '/laporan-pemasukkan',
            {
                bulan: selectedBulan,
                tahun: selectedTahun,
                search: searchQuery,
                metode: selectedMetode,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleExportExcel = () => {
        window.location.href = `/laporan-pemasukkan/export/excel?bulan=${selectedBulan}&tahun=${selectedTahun}`;
    };

    const handleExportPDF = () => {
        window.location.href = `/laporan-pemasukkan/export/pdf?bulan=${selectedBulan}&tahun=${selectedTahun}`;
    };

    const getMetodeBadge = (metode: string) => {
        const colors: Record<string, { bg: string; text: string }> = {
            cash: { bg: 'bg-green-100', text: 'text-green-700' },
            qris: { bg: 'bg-blue-100', text: 'text-blue-700' },
        };
        const color = colors[metode] || {
            bg: 'bg-gray-100',
            text: 'text-gray-700',
        };
        return (
            <span
                className={`${color.bg} ${color.text} rounded-md px-3 py-1 text-xs font-semibold`}
            >
                {metode}
            </span>
        );
    };

    const bulanOptions = [
        { value: 1, label: 'Januari' },
        { value: 2, label: 'Februari' },
        { value: 3, label: 'Maret' },
        { value: 4, label: 'April' },
        { value: 5, label: 'Mei' },
        { value: 6, label: 'Juni' },
        { value: 7, label: 'Juli' },
        { value: 8, label: 'Agustus' },
        { value: 9, label: 'September' },
        { value: 10, label: 'Oktober' },
        { value: 11, label: 'November' },
        { value: 12, label: 'Desember' },
    ];

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <h2 className="mb-3 text-lg font-semibold">
                        Laporan Pemasukan
                    </h2>
                    <div className="mb-5 flex items-center gap-3">
                        <Button onClick={handleExportExcel}>
                            Export Excel
                        </Button>
                        <Button onClick={handleExportPDF}>Export Pdf</Button>
                    </div>

                    <Card className="mb-5">
                        <CardContent className="">
                            <div className="flex flex-wrap gap-4">
                                <Select
                                    value={selectedBulan.toString()}
                                    onValueChange={(value) =>
                                        setSelectedBulan(parseInt(value))
                                    }
                                >
                                    <SelectTrigger className="w-full md:w-48">
                                        <SelectValue placeholder="Pilih Bulan" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {bulanOptions.map((bulan) => (
                                            <SelectItem
                                                key={bulan.value}
                                                value={bulan.value.toString()}
                                            >
                                                {bulan.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={selectedTahun.toString()}
                                    onValueChange={(value) =>
                                        setSelectedTahun(parseInt(value))
                                    }
                                >
                                    <SelectTrigger className="w-full md:w-32">
                                        <SelectValue placeholder="Tahun" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tahunOptions.map((tahun) => (
                                            <SelectItem
                                                key={tahun}
                                                value={tahun.toString()}
                                            >
                                                {tahun}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleFilter}
                                    variant="default"
                                >
                                    Terapkan Filter
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-5">
                        <Card className="border-green-600 bg-gradient-to-br from-green-100 to-white">
                            <CardHeader className="pb-2">
                                <CardDescription>
                                    Total Pemasukan
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold">
                                    {formatRupiah(summary.total)}
                                </p>
                                <p className="mt-2 text-sm">
                                    <TrendingUp className="mr-1 inline h-4 w-4" />
                                    {summary.perubahan > 0 ? '+' : ''}
                                    {summary.perubahan}% dari bulan lalu
                                </p>
                            </CardContent>
                        </Card>

                        <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>
                                        Jumlah Transaksi
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {summary.totalTransaksi}
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        transaksi berhasil
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>
                                        Rata-rata per Transaksi
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {formatRupiah(summary.rataRata)}
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        per transaksi
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardDescription>
                                        Hari Tertinggi
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-lg font-bold text-gray-900">
                                        {summary.hariTertinggi.tanggal}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-green-600">
                                        {formatRupiah(
                                            summary.hariTertinggi.total,
                                        )}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-5">
                            {/* Grafik Trend Harian */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Trend Pemasukan Harian
                                    </CardTitle>
                                    <CardDescription>
                                        Grafik pemasukan per hari bulan ini
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-64">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="tanggal" />
                                                <YAxis
                                                    tickFormatter={(value) =>
                                                        `${(value / 1000000).toFixed(1)}jt`
                                                    }
                                                />
                                                <Tooltip
                                                    formatter={(
                                                        value: number,
                                                    ) => formatRupiah(value)}
                                                    contentStyle={{
                                                        borderRadius: '8px',
                                                        border: '1px solid #e2e8f0',
                                                    }}
                                                />
                                                <Line
                                                    type="monotone"
                                                    dataKey="total"
                                                    stroke="#10B981"
                                                    strokeWidth={3}
                                                    name="Pemasukan"
                                                    dot={{
                                                        fill: '#10B981',
                                                        r: 4,
                                                    }}
                                                    activeDot={{ r: 6 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Metode Pembayaran */}
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle>
                                        Distribusi Metode Pembayaran
                                    </CardTitle>
                                    <CardDescription>
                                        Distribusi pemasukan berdasarkan metode
                                        pembayaran
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div className="h-64">
                                            <ResponsiveContainer
                                                width="100%"
                                                height="100%"
                                            >
                                                <PieChart>
                                                    <Pie
                                                        data={metodeData}
                                                        dataKey="value"
                                                        nameKey="name"
                                                        cx="50%"
                                                        cy="50%"
                                                        outerRadius={90}
                                                        label={({ value }) =>
                                                            `${value}%`
                                                        }
                                                    >
                                                        {metodeData.map(
                                                            (entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={
                                                                        entry.color
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </Pie>
                                                    <Tooltip
                                                        formatter={(
                                                            value: number,
                                                        ) => `${value}%`}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="space-y-3">
                                            {metodeData.map((item, idx) => (
                                                <div key={idx}>
                                                    <div className="mb-2 flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div
                                                                className="h-3 w-3 rounded"
                                                                style={{
                                                                    background:
                                                                        item.color,
                                                                }}
                                                            ></div>
                                                            <span className="text-sm font-medium text-gray-700">
                                                                {item.name}
                                                            </span>
                                                        </div>
                                                        <span className="text-sm font-semibold text-gray-900">
                                                            {formatRupiah(
                                                                item.total,
                                                            )}
                                                        </span>
                                                    </div>
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                                        <div
                                                            className="h-full rounded-full transition-all duration-300"
                                                            style={{
                                                                width: `${item.value}%`,
                                                                background:
                                                                    item.color,
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Produk Terlaris */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Produk Terlaris</CardTitle>
                                    <CardDescription>
                                        Top 10 produk bulan ini
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-64">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <BarChart data={produkData}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis
                                                    dataKey="nama"
                                                    angle={-45}
                                                    textAnchor="end"
                                                    height={100}
                                                />
                                                <YAxis />
                                                <Tooltip
                                                    formatter={(
                                                        value: number,
                                                    ) => `${value} pcs`}
                                                    contentStyle={{
                                                        borderRadius: '8px',
                                                        border: '1px solid #e2e8f0',
                                                    }}
                                                />
                                                <Legend />
                                                <Bar
                                                    dataKey="qty"
                                                    fill="#10B981"
                                                    radius={[4, 4, 0, 0]}
                                                    name="Qty Terjual"
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold">
                                        Detail Transaksi Penjualan
                                    </h2>
                                    <div className="flex flex-wrap gap-3">
                                        <div className="relative">
                                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                            <Input
                                                type="text"
                                                placeholder="Cari invoice, pelanggan..."
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-64 pl-10"
                                            />
                                        </div>
                                        <Select
                                            value={selectedMetode}
                                            onValueChange={(value) => {
                                                setSelectedMetode(value);
                                                router.get(
                                                    '/laporan-pemasukkan',
                                                    {
                                                        bulan: selectedBulan,
                                                        tahun: selectedTahun,
                                                        search: searchQuery,
                                                        metode: value,
                                                    },
                                                    {
                                                        preserveState: true,
                                                        preserveScroll: true,
                                                    },
                                                );
                                            }}
                                        >
                                            <SelectTrigger className="w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="semua">
                                                    Semua Metode
                                                </SelectItem>
                                                {metodeList.map(
                                                    (metode, idx) => (
                                                        <SelectItem
                                                            key={idx}
                                                            value={metode}
                                                        >
                                                            {metode}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Invoice</TableHead>
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Pelanggan</TableHead>
                                            <TableHead>Items</TableHead>
                                            <TableHead>Metode</TableHead>
                                            <TableHead>Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {penjualan.data.map((item, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell className="font-medium">
                                                    {item.invoice}
                                                </TableCell>
                                                <TableCell>
                                                    {item.tanggal}
                                                </TableCell>
                                                <TableCell>
                                                    {item.pelanggan}
                                                </TableCell>
                                                <TableCell className="max-w-xs truncate">
                                                    {item.items}
                                                </TableCell>
                                                <TableCell>
                                                    {getMetodeBadge(
                                                        item.metode_pembayaran,
                                                    )}
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {formatRupiah(item.total)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>

                                <IndexPagination
                                    links={{
                                        links: penjualan.links,
                                        from: penjualan.from,
                                        to: penjualan.to,
                                        total: penjualan.total,
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Index;
