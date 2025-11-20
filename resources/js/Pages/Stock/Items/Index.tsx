import IndexPagination from '@/components/index-menu-pagination';
import { Badge } from '@/components/ui/badge';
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
    { title: 'Kelola Stok', href: '' },
    { title: 'Stock Items', href: '/stok-items' },
];

interface FlashMessage {
    success?: string;
    error?: string;
    message?: string;
}

interface ItemType {
    id: number;
    nama_bahan: string;
    kategori: string;
    satuan: string;
    stok_minimal: number;
    is_active: boolean;
    current_stock: number;
}
interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface FiltersType {
    kategori: string;
}

interface ItemsType {
    data: ItemType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface Props {
    items: ItemsType;
    filters: FiltersType;
}

const Index = ({ items, filters }: Props) => {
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

    function deleteMenu(id: number) {
        if (confirm('Anda yakin menghapus menu ini?')) {
            router.delete(`/stok-items/${id}`);
        }
    }

    const handleSearch = useRef(
        debounce((query: string) => {
            router.get(
                '/stok-items',
                { search: query },
                { preserveState: true, replace: true },
            );
        }, 500),
    ).current;

    function handleKategoriChange(value: string) {
        router.get(
            '/stok-items',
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

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <h2 className="mb-3 text-lg font-semibold">Items Stock</h2>
                    <div className="mb-5 flex items-center justify-between gap-3">
                        {/*Search*/}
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
                                <SelectItem value="Biji Kopi">
                                    Biji Kopi
                                </SelectItem>
                                <SelectItem value="Susu">Susu</SelectItem>
                                <SelectItem value="Gula">Gula</SelectItem>
                                <SelectItem value="Bubuk">Bubuk</SelectItem>
                                <SelectItem value="Sirup">Sirup</SelectItem>
                                <SelectItem value="Cup">Cup</SelectItem>
                                <SelectItem value="Packaging">
                                    Packaging
                                </SelectItem>
                                <SelectItem value="Topping">Topping</SelectItem>
                                <SelectItem value="Topping">
                                    Item Lainya
                                </SelectItem>
                                <SelectItem value="all">Semua</SelectItem>
                            </SelectContent>
                        </Select>

                        {/*Button tambah item*/}
                        <Button asChild>
                            <Link href="/stok-items/create"> Tambah Item</Link>
                        </Button>
                    </div>

                    {/*Tabel*/}
                    <Card>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Nama Bahan</TableHead>
                                        <TableHead>Kategori</TableHead>
                                        <TableHead>Stok Saat Ini</TableHead>
                                        <TableHead>Stok Minimal</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.data.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                {item.nama_bahan}
                                            </TableCell>
                                            <TableCell>
                                                {item.kategori}
                                            </TableCell>
                                            <TableCell>
                                                {item.current_stock > 0 ? (
                                                    `${item.current_stock} ${item.satuan}`
                                                ) : (
                                                    <span>Belum ada stok</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {item.stok_minimal}{' '}
                                                {item.satuan}
                                            </TableCell>
                                            <TableCell>
                                                {item.is_active ? (
                                                    <Badge className="bg-green-500">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-red-500">
                                                        Inactive
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="space-x-1">
                                                <Button asChild size={'sm'}>
                                                    <Link
                                                        href={`/stok-items/${item.id}/edit`}
                                                    >
                                                        Edit
                                                    </Link>
                                                </Button>
                                                <Button
                                                    onClick={() =>
                                                        deleteMenu(item.id)
                                                    }
                                                    size={'sm'}
                                                    variant={'destructive'}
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
                    <IndexPagination links={items} />
                </div>
            </div>
        </Layout>
    );
};

export default Index;
