import IndexPagination from '@/components/index-menu-pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Link, router, usePage } from '@inertiajs/react';
import { debounce } from 'lodash';
import { Search } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Pengeluaran', href: '/pengeluaran' },
];

interface FlashMessage {
    success?: string;
    error?: string;
    message?: string;
}

interface PengeluaranType {
    id: number;
    tanggal: string;
    kategori: string;
    supplier: string;
    total: number;
    catatan: string;
    bukti_foto: string;
    input_by: string;
    items_count: number;
}

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface PengeluaransType {
    data: PengeluaranType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface FiltersType {
    kategori: string;
}

interface IndexProps {
    pengeluarans: PengeluaransType;
    filters: FiltersType;
}

const Index = ({ pengeluarans, filters }: IndexProps) => {
    const { flash } = usePage<{ flash: FlashMessage }>().props;

    useEffect(() => {
        if (flash.success) {
            toast.success(flash.success);
        }

        if (flash.error) {
            toast.error(flash.error);
        }

        if (flash.message) {
            toast.info(flash.message);
        }
    }, [flash]);

    const handleSearch = useRef(
        debounce((query: string) => {
            router.get(
                '/pengeluaran',
                { search: query },
                { preserveState: true, replace: true },
            );
        }, 500),
    ).current;

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatCurrency = (amount: number) => {
        return 'Rp. ' + Math.round(amount).toLocaleString('id-ID');
    };

    function handleKategoriChange(value: string) {
        router.get(
            '/pengeluaran',
            {
                kategori: value,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    }

    function onSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
        const query = e.target.value;
        handleSearch(query);
    }

    function deletePengeluaran(id: number) {
        if (confirm('Anda yakin menghapus pengeluaran?')) {
            router.delete(`/pengeluaran/${id}`);
        }
    }

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <h2 className="mb-3 text-lg font-semibold">Pengeluaran</h2>
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div className="relative w-full">
                            <Input
                                id={'search'}
                                className="peer ps-9"
                                placeholder="search"
                                type="search"
                                onChange={onSearchChange}
                            />
                            <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 peer-disabled:opacity-50">
                                <Search size={16} aria-hidden="true" />
                            </div>
                        </div>
                        {/*Filter kategori*/}
                        <Select
                            value={filters.kategori}
                            onValueChange={handleKategoriChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Bahan Baku">
                                    Bahan Baku
                                </SelectItem>
                                <SelectItem value="Operasional">
                                    Operasional
                                </SelectItem>
                                <SelectItem value="Peralatan">
                                    Peralatan
                                </SelectItem>
                                <SelectItem value="Gaji">Gaji</SelectItem>
                                <SelectItem value="Lainnya">Lainnya</SelectItem>
                                <SelectItem value="all">
                                    Semua Kategori
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        {/*Button tambah opname*/}
                        <Button asChild>
                            <Link href="/pengeluaran/create">
                                Tambah Pengeluaran
                            </Link>
                        </Button>
                    </div>
                    {/*Tabel*/}
                    <Card>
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
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pengeluarans.data.map((pengeluaran) => (
                                        <TableRow key={pengeluaran.id}>
                                            <TableCell>
                                                {formatDate(
                                                    pengeluaran.tanggal,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {pengeluaran.kategori}
                                            </TableCell>
                                            <TableCell>
                                                {pengeluaran.supplier}
                                            </TableCell>
                                            <TableCell>
                                                {pengeluaran.items_count}
                                            </TableCell>
                                            <TableCell>
                                                {formatCurrency(
                                                    pengeluaran.total,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {pengeluaran.input_by}
                                            </TableCell>
                                            <TableCell className="space-x-1">
                                                <Button asChild size={'sm'}>
                                                    <Link
                                                        href={`/pengeluaran/${pengeluaran.id}`}
                                                        onClick={() =>
                                                            handleSearch.cancel()
                                                        }
                                                    >
                                                        Lihat
                                                    </Link>
                                                </Button>
                                                <Button asChild size="sm">
                                                    <Link
                                                        href={`/pengeluaran/${pengeluaran.id}/edit`}
                                                        onClick={() =>
                                                            handleSearch.cancel()
                                                        }
                                                    >
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() =>
                                                        deletePengeluaran(
                                                            pengeluaran.id,
                                                        )
                                                    }
                                                >
                                                    Hapus
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <IndexPagination links={pengeluarans} />
                </div>
            </div>
        </Layout>
    );
};

export default Index;
