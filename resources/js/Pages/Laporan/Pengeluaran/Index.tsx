// import IndexPagination from '@/components/index-menu-pagination';
// import { Button } from '@/components/ui/button';
// import {
//     Card,
//     CardContent,
//     CardDescription,
//     CardHeader,
//     CardTitle,
// } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import Layout from '@/components/ui/layout';
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from '@/components/ui/select';
// import {
//     Table,
//     TableBody,
//     TableCell,
//     TableHead,
//     TableHeader,
//     TableRow,
// } from '@/components/ui/table';
// import { router } from '@inertiajs/react';
// import { Search, TrendingDown } from 'lucide-react';
// import { useState } from 'react';
// import {
//     Bar,
//     BarChart,
//     CartesianGrid,
//     Cell,
//     Legend,
//     Line,
//     LineChart,
//     Pie,
//     PieChart,
//     ResponsiveContainer,
//     Tooltip,
//     XAxis,
//     YAxis,
// } from 'recharts';

// interface Summary {
//     total: number;
//     totalTransaksi: number;
//     rataRata: number;
//     perubahan: number;
//     kategoriTerbesar: {
//         nama: string;
//         total: number;
//         persentase: number;
//     };
// }

// interface KategoriData {
//     name: string;
//     value: number;
//     total: number;
//     color: string;
// }

// interface TrendData {
//     tanggal: string;
//     total: number;
// }

// interface PerbandinganBulanan {
//     bulan: string;
//     bahanBaku: number;
//     gaji: number;
//     operasional: number;
//     marketing: number;
//     lainnya: number;
// }

// interface Pengeluaran {
//     id: number;
//     kode: string;
//     tanggal: string;
//     keterangan: string;
//     kategori: string;
//     supplier: string;
//     jumlah: number;
//     jumlah_item: number;
//     bukti_foto: string | null;
//     dicatat: string;
// }

// interface LinksType {
//     url: string | null;
//     label: string;
//     active: boolean;
// }

// interface PaginatedPengeluaran {
//     data: Pengeluaran[];
//     links: LinksType[];
//     from: number;
//     to: number;
//     total: number;
// }

// interface Filters {
//     bulan: string;
//     tahun: string;
//     kategori: string;
//     search: string;
// }

// interface Props {
//     summary: Summary;
//     kategoriData: KategoriData[];
//     trendData: TrendData[];
//     perbandinganBulanan: PerbandinganBulanan[];
//     pengeluaran: PaginatedPengeluaran;
//     kategoriList: string[];
//     filters: Filters;
// }

// const Index = ({
//     summary,
//     kategoriData,
//     trendData,
//     perbandinganBulanan,
//     pengeluaran,
//     kategoriList,
//     filters,
// }: Props) => {
//     const [searchQuery, setSearchQuery] = useState(filters.search || '');
//     const [selectedKategori, setSelectedKategori] = useState(
//         filters.kategori || 'semua',
//     );
//     const [selectedBulan, setSelectedBulan] = useState(
//         parseInt(filters.bulan) || new Date().getMonth() + 1,
//     );
//     const [selectedTahun, setSelectedTahun] = useState(
//         parseInt(filters.tahun) || new Date().getFullYear(),
//     );

//     const formatRupiah = (num: number): string => {
//         return new Intl.NumberFormat('id-ID', {
//             style: 'currency',
//             currency: 'IDR',
//             minimumFractionDigits: 0,
//         }).format(num);
//     };

//     const handleFilter = () => {
//         router.get(
//             '/laporan/pengeluaran',
//             {
//                 bulan: selectedBulan,
//                 tahun: selectedTahun,
//                 search: searchQuery,
//                 kategori: selectedKategori,
//             },
//             {
//                 preserveState: true,
//                 preserveScroll: true,
//             },
//         );
//     };

//     const handleExportExcel = () => {
//         window.location.href = `/laporan/pengeluaran/export/excel?bulan=${selectedBulan}&tahun=${selectedTahun}`;
//     };

//     const handleExportPDF = () => {
//         window.location.href = `/laporan/pengeluaran/export/pdf?bulan=${selectedBulan}&tahun=${selectedTahun}`;
//     };

//     const getKategoriBadge = (kategori: string) => {
//         const colors: Record<string, { bg: string; text: string }> = {
//             'Bahan Baku': { bg: 'bg-red-100', text: 'text-red-700' },
//             Gaji: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
//             Operasional: { bg: 'bg-blue-100', text: 'text-blue-700' },
//             Marketing: { bg: 'bg-purple-100', text: 'text-purple-700' },
//             Sewa: { bg: 'bg-green-100', text: 'text-green-700' },
//             Listrik: { bg: 'bg-orange-100', text: 'text-orange-700' },
//             Air: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
//             Internet: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
//             Peralatan: { bg: 'bg-lime-100', text: 'text-lime-700' },
//             Maintenance: { bg: 'bg-slate-100', text: 'text-slate-700' },
//             Lainnya: { bg: 'bg-gray-100', text: 'text-gray-700' },
//         };
//         const color = colors[kategori] || {
//             bg: 'bg-gray-100',
//             text: 'text-gray-700',
//         };
//         return (
//             <span
//                 className={`${color.bg} ${color.text} rounded-md px-3 py-1 text-xs font-semibold`}
//             >
//                 {kategori}
//             </span>
//         );
//     };

//     const bulanOptions = [
//         { value: 1, label: 'Januari' },
//         { value: 2, label: 'Februari' },
//         { value: 3, label: 'Maret' },
//         { value: 4, label: 'April' },
//         { value: 5, label: 'Mei' },
//         { value: 6, label: 'Juni' },
//         { value: 7, label: 'Juli' },
//         { value: 8, label: 'Agustus' },
//         { value: 9, label: 'September' },
//         { value: 10, label: 'Oktober' },
//         { value: 11, label: 'November' },
//         { value: 12, label: 'Desember' },
//     ];

//     return (
//         <Layout>
//             <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
//                 <div className="rounded border p-6 shadow-xl">
//                     <h2 className="mb-3 text-lg font-semibold">
//                         Laporan Pengeluaran
//                     </h2>
//                     <div className="mb-5 flex items-center gap-3">
//                         <Button>Export Excel</Button>
//                         <Button>Export Pdf</Button>
//                     </div>

//                     <Card className="mb-5">
//                         <CardContent>
//                             <div className="flex flex-wrap gap-4">
//                                 <Select
//                                     value={filters.bulan.toString()}
//                                     onValueChange={(value) =>
//                                         setSelectedBulan(parseInt(value))
//                                     }
//                                 >
//                                     <SelectTrigger className="w-full">
//                                         <SelectValue />
//                                     </SelectTrigger>
//                                     <SelectContent>
//                                         {bulanOptions.map((bulan) => (
//                                             <SelectItem
//                                                 key={bulan.value}
//                                                 value={bulan.value.toString()}
//                                             >
//                                                 {bulan.label}
//                                             </SelectItem>
//                                         ))}
//                                     </SelectContent>
//                                 </Select>
//                                 <Select
//                                     value={filters.tahun.toString()}
//                                     onValueChange={(value) =>
//                                         setSelectedTahun(parseInt(value))
//                                     }
//                                 >
//                                     <SelectTrigger className="w-full">
//                                         <SelectValue placeholder="Tahun" />
//                                     </SelectTrigger>
//                                     <SelectContent>
//                                         <SelectItem value="2023">
//                                             2023
//                                         </SelectItem>
//                                         <SelectItem value="2024">
//                                             2024
//                                         </SelectItem>
//                                         <SelectItem value="2025">
//                                             2025
//                                         </SelectItem>
//                                     </SelectContent>
//                                 </Select>
//                                 <Button
//                                     onClick={handleFilter}
//                                     variant="default"
//                                 >
//                                     Terapkan Filter
//                                 </Button>
//                             </div>
//                         </CardContent>
//                     </Card>

//                     <div className="space-y-5">
//                         <Card className="border-red-600 bg-gradient-to-br from-red-100 to-white">
//                             <CardHeader className="pb-2">
//                                 <CardDescription>
//                                     Total Pengeluaran
//                                 </CardDescription>
//                             </CardHeader>
//                             <CardContent>
//                                 <p className="text-3xl font-bold">
//                                     {formatRupiah(summary.total)}
//                                 </p>
//                                 <p className="mt-2 text-sm">
//                                     <TrendingDown className="mr-1 inline h-4 w-4" />
//                                     {summary.perubahan > 0 ? '+' : ''}
//                                     {summary.perubahan}% dari bulan lalu
//                                 </p>
//                             </CardContent>
//                         </Card>

//                         <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Jumlah Transaksi
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-2xl font-bold text-gray-900">
//                                         {summary.totalTransaksi}
//                                     </p>
//                                     <p className="mt-1 text-sm text-gray-500">
//                                         transaksi pengeluaran
//                                     </p>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Rata-rata per Transaksi
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-2xl font-bold text-gray-900">
//                                         {formatRupiah(summary.rataRata)}
//                                     </p>
//                                     <p className="mt-1 text-sm text-gray-500">
//                                         per transaksi
//                                     </p>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Kategori Terbesar
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-lg font-bold text-gray-900">
//                                         {summary.kategoriTerbesar.total}
//                                     </p>
//                                     <p className="mt-1 text-sm font-semibold text-red-600">
//                                         {summary.kategoriTerbesar.nama} (
//                                         {summary.kategoriTerbesar.persentase}%)
//                                     </p>
//                                 </CardContent>
//                             </Card>
//                         </div>

//                         {/* Kategori Breakdown */}
//                         <div className="space-y-5">
//                             <Card className="lg:col-span-2">
//                                 <CardHeader>
//                                     <CardTitle>
//                                         Breakdown Kategori Pengeluaran
//                                     </CardTitle>
//                                     <CardDescription>
//                                         Distribusi pengeluaran berdasarkan
//                                         kategori
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
//                                         <div className="h-64">
//                                             <ResponsiveContainer
//                                                 width="100%"
//                                                 height="100%"
//                                             >
//                                                 <PieChart>
//                                                     <Pie
//                                                         data={kategoriData}
//                                                         dataKey="nilai"
//                                                         nameKey="nama"
//                                                         cx="50%"
//                                                         cy="50%"
//                                                         outerRadius={90}
//                                                         label={({
//                                                             persentase,
//                                                         }) => `${persentase}%`}
//                                                     >
//                                                         {kategoriData.map(
//                                                             (entry, index) => (
//                                                                 <Cell
//                                                                     key={`cell-${index}`}
//                                                                     fill={
//                                                                         entry.color
//                                                                     }
//                                                                 />
//                                                             ),
//                                                         )}
//                                                     </Pie>
//                                                     <Tooltip
//                                                         formatter={(
//                                                             value: number,
//                                                         ) => `${value}%`}
//                                                     />
//                                                 </PieChart>
//                                             </ResponsiveContainer>
//                                         </div>
//                                         <div className="space-y-3">
//                                             {kategoriData.map((item, idx) => (
//                                                 <div key={idx}>
//                                                     <div className="mb-2 flex items-center justify-between">
//                                                         <div className="flex items-center gap-2">
//                                                             <div
//                                                                 className="h-3 w-3 rounded"
//                                                                 style={{
//                                                                     background:
//                                                                         item.color,
//                                                                 }}
//                                                             ></div>
//                                                             <span className="text-sm font-medium text-gray-700">
//                                                                 {item.name}
//                                                             </span>
//                                                         </div>
//                                                         <span className="text-sm font-semibold text-gray-900">
//                                                             {formatRupiah(
//                                                                 item.total,
//                                                             )}
//                                                         </span>
//                                                     </div>
//                                                     <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
//                                                         <div
//                                                             className="h-full rounded-full transition-all duration-300"
//                                                             style={{
//                                                                 width: `${item.value}%`,
//                                                                 background:
//                                                                     item.color,
//                                                             }}
//                                                         ></div>
//                                                     </div>
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader>
//                                     <CardTitle>Trend Bulanan</CardTitle>
//                                     <CardDescription>
//                                         Perbandingan 6 bulan terakhir
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="h-64">
//                                         <ResponsiveContainer
//                                             width="100%"
//                                             height="100%"
//                                         >
//                                             <BarChart
//                                                 data={perbandinganBulanan}
//                                             >
//                                                 <CartesianGrid strokeDasharray="3 3" />
//                                                 <XAxis dataKey="bulan" />
//                                                 <YAxis
//                                                     tickFormatter={(value) =>
//                                                         `${(value / 1000000).toFixed(0)}jt`
//                                                     }
//                                                 />
//                                                 <Tooltip
//                                                     formatter={(
//                                                         value: number,
//                                                     ) => formatRupiah(value)}
//                                                     contentStyle={{
//                                                         borderRadius: '8px',
//                                                         border: '1px solid #e2e8f0',
//                                                     }}
//                                                 />
//                                                 <Legend
//                                                     wrapperStyle={{
//                                                         fontSize: '12px',
//                                                     }}
//                                                 />
//                                                 <Bar
//                                                     dataKey="bahanBaku"
//                                                     stackId="a"
//                                                     fill="#ef4444"
//                                                     name="Bahan Baku"
//                                                 />
//                                                 <Bar
//                                                     dataKey="gaji"
//                                                     stackId="a"
//                                                     fill="#f59e0b"
//                                                     name="Gaji"
//                                                 />
//                                                 <Bar
//                                                     dataKey="operasional"
//                                                     stackId="a"
//                                                     fill="#3b82f6"
//                                                     name="Operasional"
//                                                 />
//                                                 <Bar
//                                                     dataKey="marketing"
//                                                     stackId="a"
//                                                     fill="#8b5cf6"
//                                                     name="Marketing"
//                                                 />
//                                                 <Bar
//                                                     dataKey="lainnya"
//                                                     stackId="a"
//                                                     fill="#64748b"
//                                                     name="Lainnya"
//                                                 />
//                                             </BarChart>
//                                         </ResponsiveContainer>
//                                     </div>
//                                 </CardContent>
//                             </Card>

//                             {/* Grafik Trend Harian */}
//                             <Card>
//                                 <CardHeader>
//                                     <CardTitle>
//                                         Trend Pengeluaran Harian
//                                     </CardTitle>
//                                     <CardDescription>
//                                         Grafik pengeluaran per hari bulan ini
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="h-64">
//                                         <ResponsiveContainer
//                                             width="100%"
//                                             height="100%"
//                                         >
//                                             <LineChart>
//                                                 data={trendData}
//                                                 <CartesianGrid strokeDasharray="3 3" />
//                                                 <XAxis dataKey="tanggal" />
//                                                 <YAxis
//                                                     tickFormatter={(value) =>
//                                                         `${(value / 1000000).toFixed(1)}jt`
//                                                     }
//                                                 />
//                                                 <Tooltip
//                                                     formatter={(
//                                                         value: number,
//                                                     ) => formatRupiah(value)}
//                                                     contentStyle={{
//                                                         borderRadius: '8px',
//                                                         border: '1px solid #e2e8f0',
//                                                     }}
//                                                 />
//                                                 <Line
//                                                     type="monotone"
//                                                     dataKey="pengeluaran"
//                                                     stroke="#EF4444"
//                                                     strokeWidth={3}
//                                                     name="Pengeluaran"
//                                                     dot={{
//                                                         fill: '#EF4444',
//                                                         r: 4,
//                                                     }}
//                                                     activeDot={{ r: 6 }}
//                                                 />
//                                             </LineChart>
//                                         </ResponsiveContainer>
//                                     </div>
//                                 </CardContent>
//                             </Card>
//                         </div>

//                         <Card>
//                             <CardHeader>
//                                 <div className="flex flex-wrap items-center justify-between gap-3">
//                                     <h2 className="text-lg font-bold">
//                                         Detail Transaksi Pengeluaran
//                                     </h2>
//                                     <div className="flex flex-wrap gap-3">
//                                         <div className="relative">
//                                             <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//                                             <Input
//                                                 type="text"
//                                                 placeholder="Cari keterangan, supplier..."
//                                                 value={searchQuery}
//                                                 onChange={(e) =>
//                                                     setSearchQuery(
//                                                         e.target.value,
//                                                     )
//                                                 }
//                                                 onKeyPress={(e) =>
//                                                     e.key === 'Enter' &&
//                                                     handleFilter()
//                                                 }
//                                                 className="w-64 pl-10"
//                                             />
//                                         </div>
//                                         <Select
//                                             value={selectedKategori}
//                                             onValueChange={setSelectedKategori}
//                                         >
//                                             <SelectTrigger className="w-40">
//                                                 <SelectValue />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 <SelectItem value="semua">
//                                                     Semua Kategori
//                                                 </SelectItem>
//                                                 {kategoriList.map(
//                                                     (kat, idx) => (
//                                                         <SelectItem
//                                                             key={idx}
//                                                             value={kat}
//                                                         >
//                                                             {kat}
//                                                         </SelectItem>
//                                                     ),
//                                                 )}
//                                             </SelectContent>
//                                         </Select>
//                                     </div>
//                                 </div>
//                             </CardHeader>
//                             <CardContent>
//                                 <Table>
//                                     <TableHeader>
//                                         <TableRow>
//                                             <TableHead>Tanggal</TableHead>
//                                             <TableHead>Kategori</TableHead>
//                                             <TableHead>Supplier</TableHead>
//                                             <TableHead>Item</TableHead>
//                                             <TableHead>Total</TableHead>
//                                             <TableHead>Input By</TableHead>
//                                         </TableRow>
//                                     </TableHeader>
//                                     <TableBody>
//                                         {pengeluaran.data.map((item, idx) => (
//                                             <TableRow>
//                                                 <TableCell>
//                                                     {item.tanggal}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.kategori}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.supplier}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.jumlah_item}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {formatRupiah(item.jumlah)}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.dicatat}
//                                                 </TableCell>
//                                             </TableRow>
//                                         ))}
//                                     </TableBody>
//                                 </Table>

//                                 <IndexPagination links={pengeluaran.links} />
//                             </CardContent>
//                         </Card>
//                     </div>
//                 </div>
//             </div>
//         </Layout>
//     );
// };

// export default Index;

// import IndexPagination from '@/components/index-menu-pagination';
// import { Button } from '@/components/ui/button';
// import {
//     Card,
//     CardContent,
//     CardDescription,
//     CardHeader,
//     CardTitle,
// } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import Layout from '@/components/ui/layout';
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from '@/components/ui/select';
// import {
//     Table,
//     TableBody,
//     TableCell,
//     TableHead,
//     TableHeader,
//     TableRow,
// } from '@/components/ui/table';
// import { router } from '@inertiajs/react';
// import { Search, TrendingDown } from 'lucide-react';
// import { useState } from 'react';
// import {
//     Bar,
//     BarChart,
//     CartesianGrid,
//     Cell,
//     Legend,
//     Line,
//     LineChart,
//     Pie,
//     PieChart,
//     ResponsiveContainer,
//     Tooltip,
//     XAxis,
//     YAxis,
// } from 'recharts';

// interface Summary {
//     total: number;
//     totalTransaksi: number;
//     rataRata: number;
//     perubahan: number;
//     kategoriTerbesar: {
//         nama: string;
//         total: number;
//         persentase: number;
//     };
// }

// interface KategoriData {
//     name: string;
//     value: number;
//     total: number;
//     color: string;
// }

// interface TrendData {
//     tanggal: string;
//     total: number;
// }

// interface PerbandinganBulanan {
//     bulan: string;
//     bahanBaku: number;
//     gaji: number;
//     operasional: number;
//     marketing: number;
//     lainnya: number;
// }

// interface Pengeluaran {
//     id: number;
//     kode: string;
//     tanggal: string;
//     keterangan: string;
//     kategori: string;
//     supplier: string;
//     jumlah: number;
//     jumlah_item: number;
//     bukti_foto: string | null;
//     dicatat: string;
// }

// interface LinksType {
//     url: string;
//     label: string;
//     active: boolean;
// }

// interface PaginatedPengeluaran {
//     data: Pengeluaran[];
//     links: LinksType[];
//     from: number;
//     to: number;
//     total: number;
// }

// interface Filters {
//     bulan: string;
//     tahun: string;
//     kategori: string;
//     search: string;
// }

// interface Props {
//     summary: Summary;
//     kategoriData: KategoriData[];
//     trendData: TrendData[];
//     perbandinganBulanan: PerbandinganBulanan[];
//     pengeluaran: PaginatedPengeluaran;
//     kategoriList: string[];
//     filters: Filters;
// }

// const Index = ({
//     summary,
//     kategoriData,
//     trendData,
//     perbandinganBulanan,
//     pengeluaran,
//     kategoriList,
//     filters,
// }: Props) => {
//     const [searchQuery, setSearchQuery] = useState(filters.search || '');
//     const [selectedKategori, setSelectedKategori] = useState(
//         filters.kategori || 'semua',
//     );
//     const [selectedBulan, setSelectedBulan] = useState(
//         parseInt(filters.bulan) || new Date().getMonth() + 1,
//     );
//     const [selectedTahun, setSelectedTahun] = useState(
//         parseInt(filters.tahun) || new Date().getFullYear(),
//     );

//     const formatRupiah = (num: number): string => {
//         return new Intl.NumberFormat('id-ID', {
//             style: 'currency',
//             currency: 'IDR',
//             minimumFractionDigits: 0,
//         }).format(num);
//     };

//     const handleFilter = () => {
//         router.get(
//             '/laporan/pengeluaran',
//             {
//                 bulan: selectedBulan,
//                 tahun: selectedTahun,
//                 search: searchQuery,
//                 kategori: selectedKategori,
//             },
//             {
//                 preserveState: true,
//                 preserveScroll: true,
//             },
//         );
//     };

//     const handleExportExcel = () => {
//         window.location.href = `/laporan/pengeluaran/export/excel?bulan=${selectedBulan}&tahun=${selectedTahun}`;
//     };

//     const handleExportPDF = () => {
//         window.location.href = `/laporan/pengeluaran/export/pdf?bulan=${selectedBulan}&tahun=${selectedTahun}`;
//     };

//     const getKategoriBadge = (kategori: string) => {
//         const colors: Record<string, { bg: string; text: string }> = {
//             'Bahan Baku': { bg: 'bg-red-100', text: 'text-red-700' },
//             Gaji: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
//             Operasional: { bg: 'bg-blue-100', text: 'text-blue-700' },
//             Marketing: { bg: 'bg-purple-100', text: 'text-purple-700' },
//             Sewa: { bg: 'bg-green-100', text: 'text-green-700' },
//             Listrik: { bg: 'bg-orange-100', text: 'text-orange-700' },
//             Air: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
//             Internet: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
//             Peralatan: { bg: 'bg-lime-100', text: 'text-lime-700' },
//             Maintenance: { bg: 'bg-slate-100', text: 'text-slate-700' },
//             Lainnya: { bg: 'bg-gray-100', text: 'text-gray-700' },
//         };
//         const color = colors[kategori] || {
//             bg: 'bg-gray-100',
//             text: 'text-gray-700',
//         };
//         return (
//             <span
//                 className={`${color.bg} ${color.text} rounded-md px-3 py-1 text-xs font-semibold`}
//             >
//                 {kategori}
//             </span>
//         );
//     };

//     const bulanOptions = [
//         { value: 1, label: 'Januari' },
//         { value: 2, label: 'Februari' },
//         { value: 3, label: 'Maret' },
//         { value: 4, label: 'April' },
//         { value: 5, label: 'Mei' },
//         { value: 6, label: 'Juni' },
//         { value: 7, label: 'Juli' },
//         { value: 8, label: 'Agustus' },
//         { value: 9, label: 'September' },
//         { value: 10, label: 'Oktober' },
//         { value: 11, label: 'November' },
//         { value: 12, label: 'Desember' },
//     ];

//     return (
//         <Layout>
//             <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
//                 <div className="rounded border p-6 shadow-xl">
//                     <h2 className="mb-3 text-lg font-semibold">
//                         Laporan Pengeluaran
//                     </h2>
//                     <div className="mb-5 flex items-center gap-3">
//                         <Button onClick={handleExportExcel}>
//                             Export Excel
//                         </Button>
//                         <Button onClick={handleExportPDF}>Export Pdf</Button>
//                     </div>

//                     <Card className="mb-5">
//                         <CardContent className="pt-6">
//                             <div className="flex flex-wrap gap-4">
//                                 <Select
//                                     value={selectedBulan.toString()}
//                                     onValueChange={(value) =>
//                                         setSelectedBulan(parseInt(value))
//                                     }
//                                 >
//                                     <SelectTrigger className="w-full md:w-48">
//                                         <SelectValue />
//                                     </SelectTrigger>
//                                     <SelectContent>
//                                         {bulanOptions.map((bulan) => (
//                                             <SelectItem
//                                                 key={bulan.value}
//                                                 value={bulan.value.toString()}
//                                             >
//                                                 {bulan.label}
//                                             </SelectItem>
//                                         ))}
//                                     </SelectContent>
//                                 </Select>
//                                 <Select
//                                     value={selectedTahun.toString()}
//                                     onValueChange={(value) =>
//                                         setSelectedTahun(parseInt(value))
//                                     }
//                                 >
//                                     <SelectTrigger className="w-full md:w-32">
//                                         <SelectValue placeholder="Tahun" />
//                                     </SelectTrigger>
//                                     <SelectContent>
//                                         <SelectItem value="2023">
//                                             2023
//                                         </SelectItem>
//                                         <SelectItem value="2024">
//                                             2024
//                                         </SelectItem>
//                                         <SelectItem value="2025">
//                                             2025
//                                         </SelectItem>
//                                     </SelectContent>
//                                 </Select>
//                                 <Button
//                                     onClick={handleFilter}
//                                     variant="default"
//                                 >
//                                     Terapkan Filter
//                                 </Button>
//                             </div>
//                         </CardContent>
//                     </Card>

//                     <div className="space-y-5">
//                         <Card className="border-red-600 bg-gradient-to-br from-red-100 to-white">
//                             <CardHeader className="pb-2">
//                                 <CardDescription>
//                                     Total Pengeluaran
//                                 </CardDescription>
//                             </CardHeader>
//                             <CardContent>
//                                 <p className="text-3xl font-bold">
//                                     {formatRupiah(summary.total)}
//                                 </p>
//                                 <p className="mt-2 text-sm">
//                                     <TrendingDown className="mr-1 inline h-4 w-4" />
//                                     {summary.perubahan > 0 ? '+' : ''}
//                                     {summary.perubahan}% dari bulan lalu
//                                 </p>
//                             </CardContent>
//                         </Card>

//                         <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Jumlah Transaksi
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-2xl font-bold text-gray-900">
//                                         {summary.totalTransaksi}
//                                     </p>
//                                     <p className="mt-1 text-sm text-gray-500">
//                                         transaksi pengeluaran
//                                     </p>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Rata-rata per Transaksi
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-2xl font-bold text-gray-900">
//                                         {formatRupiah(summary.rataRata)}
//                                     </p>
//                                     <p className="mt-1 text-sm text-gray-500">
//                                         per transaksi
//                                     </p>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader className="pb-2">
//                                     <CardDescription>
//                                         Kategori Terbesar
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <p className="text-lg font-bold text-gray-900">
//                                         {formatRupiah(
//                                             summary.kategoriTerbesar.total,
//                                         )}
//                                     </p>
//                                     <p className="mt-1 text-sm font-semibold text-red-600">
//                                         {summary.kategoriTerbesar.nama} (
//                                         {summary.kategoriTerbesar.persentase}%)
//                                     </p>
//                                 </CardContent>
//                             </Card>
//                         </div>

//                         {/* Kategori Breakdown */}
//                         <div className="space-y-5">
//                             <Card className="lg:col-span-2">
//                                 <CardHeader>
//                                     <CardTitle>
//                                         Breakdown Kategori Pengeluaran
//                                     </CardTitle>
//                                     <CardDescription>
//                                         Distribusi pengeluaran berdasarkan
//                                         kategori
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
//                                         <div className="h-64">
//                                             <ResponsiveContainer
//                                                 width="100%"
//                                                 height="100%"
//                                             >
//                                                 <PieChart>
//                                                     <Pie
//                                                         data={kategoriData}
//                                                         dataKey="value"
//                                                         nameKey="name"
//                                                         cx="50%"
//                                                         cy="50%"
//                                                         outerRadius={90}
//                                                         label={({ value }) =>
//                                                             `${value}%`
//                                                         }
//                                                     >
//                                                         {kategoriData.map(
//                                                             (entry, index) => (
//                                                                 <Cell
//                                                                     key={`cell-${index}`}
//                                                                     fill={
//                                                                         entry.color
//                                                                     }
//                                                                 />
//                                                             ),
//                                                         )}
//                                                     </Pie>
//                                                     <Tooltip
//                                                         formatter={(
//                                                             value: number,
//                                                         ) => `${value}%`}
//                                                     />
//                                                 </PieChart>
//                                             </ResponsiveContainer>
//                                         </div>
//                                         <div className="space-y-3">
//                                             {kategoriData.map((item, idx) => (
//                                                 <div key={idx}>
//                                                     <div className="mb-2 flex items-center justify-between">
//                                                         <div className="flex items-center gap-2">
//                                                             <div
//                                                                 className="h-3 w-3 rounded"
//                                                                 style={{
//                                                                     background:
//                                                                         item.color,
//                                                                 }}
//                                                             ></div>
//                                                             <span className="text-sm font-medium text-gray-700">
//                                                                 {item.name}
//                                                             </span>
//                                                         </div>
//                                                         <span className="text-sm font-semibold text-gray-900">
//                                                             {formatRupiah(
//                                                                 item.total,
//                                                             )}
//                                                         </span>
//                                                     </div>
//                                                     <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
//                                                         <div
//                                                             className="h-full rounded-full transition-all duration-300"
//                                                             style={{
//                                                                 width: `${item.value}%`,
//                                                                 background:
//                                                                     item.color,
//                                                             }}
//                                                         ></div>
//                                                     </div>
//                                                 </div>
//                                             ))}
//                                         </div>
//                                     </div>
//                                 </CardContent>
//                             </Card>

//                             <Card>
//                                 <CardHeader>
//                                     <CardTitle>Trend Bulanan</CardTitle>
//                                     <CardDescription>
//                                         Perbandingan 6 bulan terakhir
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="h-64">
//                                         <ResponsiveContainer
//                                             width="100%"
//                                             height="100%"
//                                         >
//                                             <BarChart
//                                                 data={perbandinganBulanan}
//                                             >
//                                                 <CartesianGrid strokeDasharray="3 3" />
//                                                 <XAxis dataKey="bulan" />
//                                                 <YAxis
//                                                     tickFormatter={(value) =>
//                                                         `${(value / 1000000).toFixed(0)}jt`
//                                                     }
//                                                 />
//                                                 <Tooltip
//                                                     formatter={(
//                                                         value: number,
//                                                     ) => formatRupiah(value)}
//                                                     contentStyle={{
//                                                         borderRadius: '8px',
//                                                         border: '1px solid #e2e8f0',
//                                                     }}
//                                                 />
//                                                 <Legend
//                                                     wrapperStyle={{
//                                                         fontSize: '12px',
//                                                     }}
//                                                 />
//                                                 <Bar
//                                                     dataKey="bahanBaku"
//                                                     stackId="a"
//                                                     fill="#ef4444"
//                                                     name="Bahan Baku"
//                                                 />
//                                                 <Bar
//                                                     dataKey="gaji"
//                                                     stackId="a"
//                                                     fill="#f59e0b"
//                                                     name="Gaji"
//                                                 />
//                                                 <Bar
//                                                     dataKey="operasional"
//                                                     stackId="a"
//                                                     fill="#3b82f6"
//                                                     name="Operasional"
//                                                 />
//                                                 <Bar
//                                                     dataKey="marketing"
//                                                     stackId="a"
//                                                     fill="#8b5cf6"
//                                                     name="Marketing"
//                                                 />
//                                                 <Bar
//                                                     dataKey="lainnya"
//                                                     stackId="a"
//                                                     fill="#64748b"
//                                                     name="Lainnya"
//                                                 />
//                                             </BarChart>
//                                         </ResponsiveContainer>
//                                     </div>
//                                 </CardContent>
//                             </Card>

//                             {/* Grafik Trend Harian */}
//                             <Card>
//                                 <CardHeader>
//                                     <CardTitle>
//                                         Trend Pengeluaran Harian
//                                     </CardTitle>
//                                     <CardDescription>
//                                         Grafik pengeluaran per hari bulan ini
//                                     </CardDescription>
//                                 </CardHeader>
//                                 <CardContent>
//                                     <div className="h-64">
//                                         <ResponsiveContainer
//                                             width="100%"
//                                             height="100%"
//                                         >
//                                             <LineChart data={trendData}>
//                                                 <CartesianGrid strokeDasharray="3 3" />
//                                                 <XAxis dataKey="tanggal" />
//                                                 <YAxis
//                                                     tickFormatter={(value) =>
//                                                         `${(value / 1000000).toFixed(1)}jt`
//                                                     }
//                                                 />
//                                                 <Tooltip
//                                                     formatter={(
//                                                         value: number,
//                                                     ) => formatRupiah(value)}
//                                                     contentStyle={{
//                                                         borderRadius: '8px',
//                                                         border: '1px solid #e2e8f0',
//                                                     }}
//                                                 />
//                                                 <Line
//                                                     type="monotone"
//                                                     dataKey="total"
//                                                     stroke="#EF4444"
//                                                     strokeWidth={3}
//                                                     name="Pengeluaran"
//                                                     dot={{
//                                                         fill: '#EF4444',
//                                                         r: 4,
//                                                     }}
//                                                     activeDot={{ r: 6 }}
//                                                 />
//                                             </LineChart>
//                                         </ResponsiveContainer>
//                                     </div>
//                                 </CardContent>
//                             </Card>
//                         </div>

//                         <Card>
//                             <CardHeader>
//                                 <div className="flex flex-wrap items-center justify-between gap-3">
//                                     <h2 className="text-lg font-bold">
//                                         Detail Transaksi Pengeluaran
//                                     </h2>
//                                     <div className="flex flex-wrap gap-3">
//                                         <div className="relative">
//                                             <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
//                                             <Input
//                                                 type="text"
//                                                 placeholder="Cari keterangan, supplier..."
//                                                 value={searchQuery}
//                                                 onChange={(e) =>
//                                                     setSearchQuery(
//                                                         e.target.value,
//                                                     )
//                                                 }
//                                                 onKeyPress={(e) =>
//                                                     e.key === 'Enter' &&
//                                                     handleFilter()
//                                                 }
//                                                 className="w-64 pl-10"
//                                             />
//                                         </div>
//                                         <Select
//                                             value={selectedKategori}
//                                             onValueChange={setSelectedKategori}
//                                         >
//                                             <SelectTrigger className="w-40">
//                                                 <SelectValue />
//                                             </SelectTrigger>
//                                             <SelectContent>
//                                                 <SelectItem value="semua">
//                                                     Semua Kategori
//                                                 </SelectItem>
//                                                 {kategoriList.map(
//                                                     (kat, idx) => (
//                                                         <SelectItem
//                                                             key={idx}
//                                                             value={kat}
//                                                         >
//                                                             {kat}
//                                                         </SelectItem>
//                                                     ),
//                                                 )}
//                                             </SelectContent>
//                                         </Select>
//                                     </div>
//                                 </div>
//                             </CardHeader>
//                             <CardContent>
//                                 <Table>
//                                     <TableHeader>
//                                         <TableRow>
//                                             <TableHead>Tanggal</TableHead>
//                                             <TableHead>Kategori</TableHead>
//                                             <TableHead>Supplier</TableHead>
//                                             <TableHead>Item</TableHead>
//                                             <TableHead>Total</TableHead>
//                                             <TableHead>Input By</TableHead>
//                                         </TableRow>
//                                     </TableHeader>
//                                     <TableBody>
//                                         {pengeluaran.data.map((item, idx) => (
//                                             <TableRow key={idx}>
//                                                 <TableCell>
//                                                     {item.tanggal}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {getKategoriBadge(
//                                                         item.kategori,
//                                                     )}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.supplier}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.jumlah_item}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {formatRupiah(item.jumlah)}
//                                                 </TableCell>
//                                                 <TableCell>
//                                                     {item.dicatat}
//                                                 </TableCell>
//                                             </TableRow>
//                                         ))}
//                                     </TableBody>
//                                 </Table>

//                                 <IndexPagination
//                                     links={{
//                                         links: pengeluaran.links,
//                                         from: pengeluaran.from,
//                                         to: pengeluaran.to,
//                                         total: pengeluaran.total,
//                                     }}
//                                 />
//                             </CardContent>
//                         </Card>
//                     </div>
//                 </div>
//             </div>
//         </Layout>
//     );
// };

// export default Index;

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
import { Search, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';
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
    { title: 'Laporan Pengeluaran', href: '/laporan-pengeluaran' },
];

interface Summary {
    total: number;
    totalTransaksi: number;
    rataRata: number;
    perubahan: number;
    kategoriTerbesar: {
        nama: string;
        total: number;
        persentase: number;
    };
}

interface KategoriData {
    name: string;
    value: number;
    total: number;
    color: string;
}

interface TrendData {
    tanggal: string;
    total: number;
}

interface PerbandinganBulanan {
    bulan: string;
    bahanBaku: number;
    gaji: number;
    operasional: number;
    marketing: number;
    lainnya: number;
}

interface Pengeluaran {
    id: number;
    kode: string;
    tanggal: string;
    keterangan: string;
    kategori: string;
    supplier: string;
    jumlah: number;
    jumlah_item: number;
    bukti_foto: string | null;
    dicatat: string;
}

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface PaginatedPengeluaran {
    data: Pengeluaran[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface Filters {
    bulan: string;
    tahun: string;
    kategori: string;
    search?: string;
}

interface Props {
    summary: Summary;
    kategoriData: KategoriData[];
    trendData: TrendData[];
    perbandinganBulanan: PerbandinganBulanan[];
    pengeluaran: PaginatedPengeluaran;
    kategoriList: string[];
    filters?: Filters;
}

const Index = ({
    summary,
    kategoriData,
    trendData,
    perbandinganBulanan,
    pengeluaran,
    kategoriList,
    filters,
}: Props) => {
    const [searchQuery, setSearchQuery] = useState(filters?.search ?? '');
    const [selectedKategori, setSelectedKategori] = useState(
        filters?.kategori ?? 'semua',
    );
    const [selectedBulan, setSelectedBulan] = useState(
        filters?.bulan ? parseInt(filters.bulan) : new Date().getMonth() + 1,
    );
    const [selectedTahun, setSelectedTahun] = useState(
        filters?.tahun ? parseInt(filters.tahun) : new Date().getFullYear(),
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery !== (filters?.search ?? '')) {
                router.get(
                    '/laporan-pengeluaran',
                    {
                        bulan: selectedBulan,
                        tahun: selectedTahun,
                        search: searchQuery,
                        kategori: selectedKategori,
                    },
                    {
                        preserveState: true,
                        preserveScroll: true,
                    },
                );
            }
        }, 500); // Delay 500ms after user stops typing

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
            '/laporan-pengeluaran',
            {
                bulan: selectedBulan,
                tahun: selectedTahun,
                search: searchQuery,
                kategori: selectedKategori,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleExportExcel = () => {
        window.location.href = `/laporan-pengeluaran/export/excel?bulan=${selectedBulan}&tahun=${selectedTahun}`;
    };

    const handleExportPDF = () => {
        window.location.href = `/laporan-pengeluaran/export/pdf?bulan=${selectedBulan}&tahun=${selectedTahun}`;
    };

    const getKategoriBadge = (kategori: string) => {
        const colors: Record<string, { bg: string; text: string }> = {
            'Bahan Baku': { bg: 'bg-red-100', text: 'text-red-700' },
            Gaji: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
            Operasional: { bg: 'bg-blue-100', text: 'text-blue-700' },
            Marketing: { bg: 'bg-purple-100', text: 'text-purple-700' },
            Sewa: { bg: 'bg-green-100', text: 'text-green-700' },
            Listrik: { bg: 'bg-orange-100', text: 'text-orange-700' },
            Air: { bg: 'bg-cyan-100', text: 'text-cyan-700' },
            Internet: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
            Peralatan: { bg: 'bg-lime-100', text: 'text-lime-700' },
            Maintenance: { bg: 'bg-slate-100', text: 'text-slate-700' },
            Lainnya: { bg: 'bg-gray-100', text: 'text-gray-700' },
        };
        const color = colors[kategori] || {
            bg: 'bg-gray-100',
            text: 'text-gray-700',
        };
        return (
            <span
                className={`${color.bg} ${color.text} rounded-md px-3 py-1 text-xs font-semibold`}
            >
                {kategori}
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
                        Laporan Pengeluaran
                    </h2>
                    <div className="mb-5 flex items-center gap-3">
                        <Button onClick={handleExportExcel}>
                            Export Excel
                        </Button>
                        <Button onClick={handleExportPDF}>Export Pdf</Button>
                    </div>

                    <Card className="mb-5">
                        <CardContent className="pt-6">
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
                                        <SelectItem value="2023">
                                            2023
                                        </SelectItem>
                                        <SelectItem value="2024">
                                            2024
                                        </SelectItem>
                                        <SelectItem value="2025">
                                            2025
                                        </SelectItem>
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
                        <Card className="border-red-600 bg-gradient-to-br from-red-100 to-white">
                            <CardHeader className="pb-2">
                                <CardDescription>
                                    Total Pengeluaran
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold">
                                    {formatRupiah(summary.total)}
                                </p>
                                <p className="mt-2 text-sm">
                                    <TrendingDown className="mr-1 inline h-4 w-4" />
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
                                        transaksi pengeluaran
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
                                        Kategori Terbesar
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-lg font-bold text-gray-900">
                                        {formatRupiah(
                                            summary.kategoriTerbesar.total,
                                        )}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-red-600">
                                        {summary.kategoriTerbesar.nama} (
                                        {summary.kategoriTerbesar.persentase}%)
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Kategori Breakdown */}
                        <div className="space-y-5">
                            <Card className="lg:col-span-2">
                                <CardHeader>
                                    <CardTitle>
                                        Breakdown Kategori Pengeluaran
                                    </CardTitle>
                                    <CardDescription>
                                        Distribusi pengeluaran berdasarkan
                                        kategori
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
                                                        data={kategoriData}
                                                        dataKey="value"
                                                        nameKey="name"
                                                        cx="50%"
                                                        cy="50%"
                                                        outerRadius={90}
                                                        label={({ value }) =>
                                                            `${value}%`
                                                        }
                                                    >
                                                        {kategoriData.map(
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
                                            {kategoriData.map((item, idx) => (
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

                            <Card>
                                <CardHeader>
                                    <CardTitle>Trend Bulanan</CardTitle>
                                    <CardDescription>
                                        Perbandingan 6 bulan terakhir
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-64">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <BarChart
                                                data={perbandinganBulanan}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="bulan" />
                                                <YAxis
                                                    tickFormatter={(value) =>
                                                        `${(value / 1000000).toFixed(0)}jt`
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
                                                <Legend
                                                    wrapperStyle={{
                                                        fontSize: '12px',
                                                    }}
                                                />
                                                <Bar
                                                    dataKey="bahanBaku"
                                                    stackId="a"
                                                    fill="#ef4444"
                                                    name="Bahan Baku"
                                                />
                                                <Bar
                                                    dataKey="gaji"
                                                    stackId="a"
                                                    fill="#f59e0b"
                                                    name="Gaji"
                                                />
                                                <Bar
                                                    dataKey="operasional"
                                                    stackId="a"
                                                    fill="#3b82f6"
                                                    name="Operasional"
                                                />
                                                <Bar
                                                    dataKey="marketing"
                                                    stackId="a"
                                                    fill="#8b5cf6"
                                                    name="Marketing"
                                                />
                                                <Bar
                                                    dataKey="lainnya"
                                                    stackId="a"
                                                    fill="#64748b"
                                                    name="Lainnya"
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Grafik Trend Harian */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>
                                        Trend Pengeluaran Harian
                                    </CardTitle>
                                    <CardDescription>
                                        Grafik pengeluaran per hari bulan ini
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
                                                    stroke="#EF4444"
                                                    strokeWidth={3}
                                                    name="Pengeluaran"
                                                    dot={{
                                                        fill: '#EF4444',
                                                        r: 4,
                                                    }}
                                                    activeDot={{ r: 6 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold">
                                        Detail Transaksi Pengeluaran
                                    </h2>
                                    <div className="flex flex-wrap gap-3">
                                        <div className="relative">
                                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                            <Input
                                                type="text"
                                                placeholder="Cari keterangan, supplier..."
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
                                            value={selectedKategori}
                                            onValueChange={(value) => {
                                                setSelectedKategori(value);
                                                // Auto filter when category changes
                                                router.get(
                                                    '/laporan-pengeluaran',
                                                    {
                                                        bulan: selectedBulan,
                                                        tahun: selectedTahun,
                                                        search: searchQuery,
                                                        kategori: value,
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
                                                    Semua Kategori
                                                </SelectItem>
                                                {kategoriList.map(
                                                    (kat, idx) => (
                                                        <SelectItem
                                                            key={idx}
                                                            value={kat}
                                                        >
                                                            {kat}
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
                                            <TableHead>Tanggal</TableHead>
                                            <TableHead>Kategori</TableHead>
                                            <TableHead>Supplier</TableHead>
                                            <TableHead>Item</TableHead>
                                            <TableHead>Total</TableHead>
                                            <TableHead>Input By</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {pengeluaran.data.map((item, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell>
                                                    {item.tanggal}
                                                </TableCell>
                                                <TableCell>
                                                    {getKategoriBadge(
                                                        item.kategori,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {item.supplier}
                                                </TableCell>
                                                <TableCell>
                                                    {item.jumlah_item}
                                                </TableCell>
                                                <TableCell>
                                                    {formatRupiah(item.jumlah)}
                                                </TableCell>
                                                <TableCell>
                                                    {item.dicatat}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>

                                <IndexPagination
                                    links={{
                                        links: pengeluaran.links,
                                        from: pengeluaran.from,
                                        to: pengeluaran.to,
                                        total: pengeluaran.total,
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
