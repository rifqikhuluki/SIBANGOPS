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
import { JSX, useEffect, useRef } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Stok', href: '' },
    { title: 'Stock Opname', href: '/stok-opname' },
];

interface FlashMessage {
    success?: string;
    error?: string;
    message?: string;
}

interface OpnameType {
    id: number;
    opname_date: string;
    shift: string;
    nama_karyawan: string;
    notes: string | null;
    status: 'draft' | 'completed';
    created_at: string;
    update_at: string;
}

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface OpnamesType {
    data: OpnameType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

interface FiltersType {
    status: string;
}

interface IndexProps {
    opnames: OpnamesType;
    filters: FiltersType;
}

const Index = ({ opnames, filters }: IndexProps) => {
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
                '/stok-opname',
                { search: query },
                { preserveState: true, replace: true },
            );
        }, 500),
    ).current;

    function deleteMenu(id: number) {
        if (confirm('Anda yakin menghapus stock opname ini?')) {
            router.delete(`/stok-opname/${id}`);
        }
    }

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    function handleStatusChange(value: string) {
        router.get(
            '/stok-opname',
            {
                status: value,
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
                    {' '}
                    <h2 className="mb-3 text-lg font-semibold">Stok Opname</h2>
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
                        {/*Filter status*/}
                        <Select
                            value={filters.status}
                            onValueChange={handleStatusChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="all">Semua</SelectItem>
                            </SelectContent>
                        </Select>
                        {/*Button tambah opname*/}
                        <Button asChild>
                            <Link href="/stok-opname/create">Opname Baru</Link>
                        </Button>
                    </div>
                    {/*Tabel*/}
                    <Card>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Shift</TableHead>
                                        <TableHead>Karyawan</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {opnames.data.map((opname) => (
                                        <TableRow key={opname.id}>
                                            <TableCell>
                                                {formatDate(opname.opname_date)}
                                            </TableCell>
                                            <TableCell>
                                                {opname.shift}
                                            </TableCell>
                                            <TableCell>
                                                {opname.nama_karyawan}
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(opname.status)}
                                            </TableCell>
                                            <TableCell className="space-x-1">
                                                <Button asChild size={'sm'}>
                                                    <Link
                                                        href={`/stok-opname/${opname.id}`}
                                                        onClick={() =>
                                                            handleSearch.cancel()
                                                        }
                                                    >
                                                        Lihat
                                                    </Link>
                                                </Button>
                                                {opname.status === 'draft' && (
                                                    <>
                                                        <Link
                                                            href={`/stok-opname/${opname.id}/edit`}
                                                        >
                                                            <Button size="sm">
                                                                Edit
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() =>
                                                                deleteMenu(
                                                                    opname.id,
                                                                )
                                                            }
                                                        >
                                                            Hapus
                                                        </Button>
                                                    </>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <IndexPagination links={opnames} />
                </div>
            </div>
        </Layout>
    );
};

export default Index;
