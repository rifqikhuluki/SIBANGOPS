import IndexPagination from '@/components/index-menu-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import Layout from '@/components/ui/layout';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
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
import { cn } from '@/lib/utils';
import { BreadcrumbItem, PageProps } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
    ArrowDownIcon,
    ArrowUpIcon,
    Calendar as CalendarIcon,
    Search,
} from 'lucide-react';
import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Label,
    LabelList,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from 'recharts';

interface SummaryCardProps {
    title: string;
    icon: React.ElementType;
    value: string;
    subtitle?: string;
    trend?: 'up' | 'down';
    color?: 'green' | 'red';
}

interface PaginationLink {
    url: string;
    label: string;
    active: boolean;
}

interface PaginationData {
    links: PaginationLink[];
    to: number;
    from: number;
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
}

interface DashboardProps extends PageProps {
    tanggal: string;
    summary: {
        pemasukan: {
            total: number;
            perubahan: number;
        };
        pengeluaran: {
            total: number;
            perubahan: number;
        };
    };
    menuTerlaris: Array<{
        nama_menu: string;
        total_qty: number;
    }>;
    metodePembayaran: Array<{
        metode: string;
        total: number;
        jumlah_transaksi: number;
    }>;
    dataPesanan: {
        data: Array<{
            id: number;
            invoice: string;
            tanggal: string;
            pelanggan: string;
            items: string;
            qty: number;
            metode: string;
            total: number;
            status: 'pending' | 'completed';
        }>;
        links: PaginationLink[];
        meta: {
            from: number;
            to: number;
            total: number;
            current_page: number;
            last_page: number;
            per_page: number;
        };
    };
    statistics: {
        total_transaksi: number;
        transaksi_pending: number;
        total_pengeluaran: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

const SummaryCard = ({
    title,
    icon: Icon,
    value,
    subtitle,
    trend,
    color = 'green',
}: SummaryCardProps) => {
    return (
        <Card
            className={cn(
                color === 'green' &&
                    'border-green-700 bg-gradient-to-br from-green-100 to-white',
                color === 'red' &&
                    'border-red-700 bg-gradient-to-br from-red-100 to-white',
            )}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle
                    className={cn(
                        'text-sm font-medium',
                        color === 'green' && 'text-green-700',
                        color === 'red' && 'text-red-700',
                    )}
                >
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{value}</div>
                {subtitle && (
                    <p
                        className={cn(
                            'mt-2 flex items-center gap-1 text-sm',
                            color === 'green' && 'text-green-700',
                            color === 'red' && 'text-red-700',
                        )}
                    >
                        <Icon className="h-4 w-4" />
                        {subtitle}
                    </p>
                )}
            </CardContent>
        </Card>
    );
};

const ChartBarMenuTerlaris = ({
    data,
}: {
    data: Array<{ nama_menu: string; total_qty: number }>;
}) => {
    const chartData = data.map((item) => ({
        menu: item.nama_menu,
        qty: item.total_qty,
        fill: '#10b981',
    }));

    const chartConfig = {
        qty: { label: 'Terjual', color: '#10b981' },
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>5 Menu Terlaris</CardTitle>
                <CardDescription>
                    Produk dengan penjualan tertinggi hari ini
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer
                    config={chartConfig}
                    className="h-[300px] w-full"
                >
                    <BarChart
                        data={chartData}
                        margin={{ top: 20, right: 12, bottom: 20, left: 12 }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="menu"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            tickFormatter={(value) => value.slice(0, 10)}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar dataKey="qty" fill="#10b981" radius={8}>
                            <LabelList
                                position="top"
                                offset={12}
                                className="fill-foreground"
                                fontSize={12}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
};

const ChartPieMetodePembayaran = ({
    data,
}: {
    data: Array<{ metode: string; total: number; jumlah_transaksi: number }>;
}) => {
    const colorMap: Record<string, string> = {
        cash: '#10b981',
        qris: '#3b82f6',
    };

    const chartData = data.map((item) => ({
        metode: item.metode,
        total: item.total,
        fill: colorMap[item.metode] || '#6b7280',
    }));

    const totalTransaksi = chartData.reduce((acc, curr) => acc + curr.total, 0);

    return (
        <Card className="flex flex-col">
            <CardHeader className="items-center pb-0">
                <CardTitle>Metode Pembayaran</CardTitle>
                <CardDescription>
                    Distribusi pembayaran hari ini
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <ChartContainer
                    config={{}}
                    className="mx-auto aspect-square max-h-[300px]"
                >
                    <PieChart>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Pie
                            data={chartData}
                            dataKey="total"
                            nameKey="metode"
                            innerRadius={60}
                            strokeWidth={5}
                        >
                            <Label
                                content={({ viewBox }) => {
                                    if (
                                        viewBox &&
                                        'cx' in viewBox &&
                                        'cy' in viewBox
                                    ) {
                                        return (
                                            <text
                                                x={viewBox.cx}
                                                y={viewBox.cy}
                                                textAnchor="middle"
                                                dominantBaseline="middle"
                                            >
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={viewBox.cy}
                                                    className="fill-foreground text-3xl font-bold"
                                                >
                                                    {totalTransaksi.toLocaleString(
                                                        'id-ID',
                                                    )}
                                                </tspan>
                                                <tspan
                                                    x={viewBox.cx}
                                                    y={(viewBox.cy || 0) + 24}
                                                    className="fill-muted-foreground"
                                                >
                                                    Total Transaksi
                                                </tspan>
                                            </text>
                                        );
                                    }
                                }}
                            />
                        </Pie>
                    </PieChart>
                </ChartContainer>
                <div className="mt-4 flex justify-center gap-6">
                    {chartData.map((item) => (
                        <div
                            key={item.metode}
                            className="flex items-center gap-2"
                        >
                            <div
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: item.fill }}
                            />
                            <span className="text-sm text-muted-foreground">
                                {item.metode}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

const DataTablePesanan = ({
    data,
    pagination,
}: {
    data: DashboardProps['dataPesanan']['data'];
    pagination: PaginationData;
}) => {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<
        'all' | 'pending' | 'completed'
    >('all');

    const filteredData = data.filter((item) => {
        const matchSearch =
            item.invoice.toLowerCase().includes(search.toLowerCase()) ||
            item.pelanggan.toLowerCase().includes(search.toLowerCase()) ||
            item.items.toLowerCase().includes(search.toLowerCase());
        const matchStatus =
            statusFilter === 'all' || item.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div className="w-full">
            <div className="mb-4 flex items-center justify-between gap-4">
                <div className="relative max-w-sm flex-1">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Cari invoice, pelanggan, atau items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select
                    value={statusFilter}
                    onValueChange={(value: any) => setStatusFilter(value)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice</TableHead>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Pelanggan</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead className="text-center">
                                    Qty
                                </TableHead>
                                <TableHead>Metode</TableHead>
                                <TableHead className="text-right">
                                    Total
                                </TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredData.length > 0 ? (
                                filteredData.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">
                                            {item.invoice}
                                        </TableCell>
                                        <TableCell>{item.tanggal}</TableCell>
                                        <TableCell>{item.pelanggan}</TableCell>
                                        <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                                            {item.items}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {item.qty}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    item.metode === 'cash'
                                                        ? 'default'
                                                        : item.metode === 'qris'
                                                          ? 'secondary'
                                                          : 'outline'
                                                }
                                            >
                                                {item.metode}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-semibold">
                                            Rp{' '}
                                            {item.total.toLocaleString('id-ID')}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    item.status === 'completed'
                                                        ? 'default'
                                                        : 'destructive'
                                                }
                                            >
                                                {item.status === 'completed'
                                                    ? 'Completed'
                                                    : 'Pending'}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={9}
                                        className="h-24 text-center"
                                    >
                                        Tidak ada data pesanan.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <IndexPagination links={pagination} />
                </CardContent>
            </Card>
        </div>
    );
};

const Dashboard = () => {
    const {
        bulan,
        tahun,
        tanggal,
        summary,
        menuTerlaris,
        metodePembayaran,
        dataPesanan,
        statistics,
    } = usePage<DashboardProps>().props;

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(
        tanggal ? new Date(tanggal) : new Date(),
    );

    const handleFilterDate = () => {
        if (selectedDate) {
            router.get('/', {
                tanggal: format(selectedDate, 'yyyy-MM-dd'),
            });
        }
    };

    const summaryData = [
        {
            title: 'Total Pemasukan',
            icon: ArrowUpIcon,
            value: `Rp ${summary.pemasukan.total.toLocaleString('id-ID')}`,
            subtitle: `${summary.pemasukan.perubahan}% dari hari sebelumnya`,
            trend: 'up' as const,
            color: 'green' as const,
        },
        {
            title: 'Total Pengeluaran',
            icon: ArrowDownIcon,
            value: `Rp ${summary.pengeluaran.total.toLocaleString('id-ID')}`,
            subtitle: `${summary.pengeluaran.perubahan}% dari hari sebelumnya`,
            trend: 'down' as const,
            color: 'red' as const,
        },
    ];

    const paginationData: PaginationData = {
        links: dataPesanan.links,
        from: dataPesanan.meta.from,
        to: dataPesanan.meta.to,
        total: dataPesanan.meta.total,
        current_page: dataPesanan.meta.current_page,
        last_page: dataPesanan.meta.last_page,
        per_page: dataPesanan.meta.per_page,
    };

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="flex items-end justify-between">
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <div className="flex items-center gap-2">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={'outline'}
                                        className={cn(
                                            'w-[280px] justify-start text-left font-normal',
                                            !selectedDate &&
                                                'text-muted-foreground',
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {selectedDate ? (
                                            format(selectedDate, 'PPP', {
                                                locale: id,
                                            })
                                        ) : (
                                            <span>Pilih tanggal</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={setSelectedDate}
                                        initialFocus
                                        locale={id}
                                    />
                                </PopoverContent>
                            </Popover>
                            <Button onClick={handleFilterDate}>Filter</Button>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        {summaryData.map((item) => (
                            <SummaryCard key={item.title} {...item} />
                        ))}
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <ChartBarMenuTerlaris data={menuTerlaris} />
                        <ChartPieMetodePembayaran data={metodePembayaran} />
                    </div>

                    <div className="mt-5 flex items-end justify-between">
                        <h1 className="text-xl font-bold">Data Pesanan</h1>
                        <p className="text-sm text-muted-foreground">
                            Total: {statistics.total_transaksi} | Pending:{' '}
                            {statistics.transaksi_pending}
                        </p>
                    </div>

                    <div className="mt-3">
                        <DataTablePesanan
                            data={dataPesanan.data}
                            pagination={paginationData}
                        />
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
