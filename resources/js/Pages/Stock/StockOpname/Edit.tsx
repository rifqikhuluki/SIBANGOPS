import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import { BreadcrumbItem } from '@/types';
import { Link, router, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Stok', href: '' },
    { title: 'Stock Opname', href: '/stok-opname' },
    { title: 'Edit Opname', href: '/stok-opname/edit' },
];

interface StockItem {
    id: number;
    nama_bahan: string;
    kategori: string;
    satuan: string;
    stok_minimal: number;
    stok_saat_ini: number;
}

interface OpnameDetail {
    id: number;
    stock_item_id: number;
    nama_bahan: string;
    kategori: string;
    satuan: string;
    stok_sebelum: number;
    stok_saat_ini: number;
    selisih: number;
}

interface StockOpname {
    id: number;
    opname_date: string;
    shift: string;
    nama_karyawan: string;
    notes?: string;
    status: string;
    details: OpnameDetail[];
}

interface EditProps {
    opname: StockOpname;
    stockItems: StockItem[];
}

const Edit = ({ opname, stockItems = [] }: EditProps) => {
    const { data, setData, put, processing, errors, transform } = useForm({
        opname_date: opname.opname_date,
        shift: opname.shift,
        nama_karyawan: opname.nama_karyawan,
        status: opname.status,
        notes: opname.notes || '',
        items: (opname.details ?? []).map((detail) => ({
            id: detail.id,
            stock_item_id: detail.stock_item_id,
            nama_bahan: detail.nama_bahan,
            kategori: detail.kategori,
            satuan: detail.satuan,
            stok_sebelum: detail.stok_sebelum,
            stok_saat_ini: detail.stok_saat_ini,
            selisih: detail.selisih,
        })),
    });

    const handleItemChange = (index: number, value: string) => {
        const next = [...data.items];

        if (value === '') {
            next[index].stok_saat_ini = 0;
            next[index].selisih = 0 - next[index].stok_sebelum;
            setData('items', next);
            return;
        }

        const v = parseFloat(value);

        if (!isNaN(v) && v >= 0) {
            next[index].stok_saat_ini = v;
            next[index].selisih = v - next[index].stok_sebelum;
            setData('items', next);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const submitData = {
            opname_date: data.opname_date,
            shift: data.shift,
            nama_karyawan: data.nama_karyawan,
            status: data.status,
            notes: data.notes,
            items: data.items.map((i) => ({
                stock_item_id: i.stock_item_id,
                stok_sebelum: i.stok_sebelum,
                stok_saat_ini: i.stok_saat_ini,
            })),
        };
        router.put(`/stok-opname/${opname.id}`, submitData);
    };

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold">Stock Opname</h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <Card className="mb-5">
                            <CardContent>
                                <div className="mb-4">
                                    <Label
                                        className="mb-2"
                                        htmlFor="opname_date"
                                    >
                                        Tanggal Opname
                                    </Label>

                                    <Input
                                        id="opname_date"
                                        type="date"
                                        value={data.opname_date}
                                        onChange={(e) =>
                                            setData(
                                                'opname_date',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    {errors.opname_date && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {errors.opname_date}
                                        </p>
                                    )}
                                </div>
                                <div className="mb-4">
                                    <Label
                                        className="mb-2"
                                        htmlFor="nama_karyawan"
                                    >
                                        Nama Karyawan
                                    </Label>
                                    <Input
                                        id="nama_karyawan"
                                        type="text"
                                        placeholder="Masukkan nama karyawan"
                                        value={data.nama_karyawan}
                                        onChange={(e) =>
                                            setData(
                                                'nama_karyawan',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    {errors.nama_karyawan && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {errors.nama_karyawan}
                                        </p>
                                    )}
                                </div>
                                <div className="mb-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <Label className="mb-2">Shift</Label>
                                        <Select
                                            value={data.shift}
                                            onValueChange={(value) =>
                                                setData('shift', value)
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Pilih Shift" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Pagi">
                                                    Pagi
                                                </SelectItem>
                                                <SelectItem value="Malam">
                                                    Malam
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.shift && (
                                            <p className="mt-1 text-sm text-red-500">
                                                {errors.shift}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <Label className="mb-2">Status</Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) =>
                                                setData('status', value)
                                            }
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Pilih Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="completed">
                                                    Completed
                                                </SelectItem>
                                                <SelectItem value="draft">
                                                    Draft
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="mt-1 text-sm text-red-500">
                                                {errors.status}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <Label className="mb-2">Catatan</Label>
                                    <Textarea
                                        placeholder="Masukkan nama karyawan"
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData('notes', e.target.value)
                                        }
                                        rows={3}
                                    />
                                    {errors.notes && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="mb-5">
                            <h2 className="text-lg font-semibold">
                                Detail Stok Opname
                            </h2>
                            <p className="text-sm">
                                Masukkan jumlah stok saat ini untuk setiap item
                            </p>
                        </div>
                        <Card>
                            <CardContent>
                                <Table className="mb-4">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nama Item</TableHead>
                                            <TableHead>Kategori</TableHead>
                                            <TableHead>Satuan</TableHead>
                                            <TableHead>Stok Sebelum</TableHead>
                                            <TableHead>Stok Saat Ini</TableHead>
                                            <TableHead>Selisih</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {data.items.map((item, index) => (
                                            <TableRow key={item.stock_item_id}>
                                                <TableCell>
                                                    {item.nama_bahan}
                                                </TableCell>
                                                <TableCell>
                                                    {item.kategori}
                                                </TableCell>
                                                <TableCell>
                                                    {item.satuan}
                                                </TableCell>
                                                <TableCell>
                                                    {item.stok_sebelum}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        value={
                                                            item.stok_saat_ini ===
                                                            0
                                                                ? ''
                                                                : item.stok_saat_ini
                                                        }
                                                        onChange={(e) =>
                                                            handleItemChange(
                                                                index,
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <span
                                                        className={
                                                            item.selisih > 0
                                                                ? 'font-semibold text-green-600'
                                                                : item.selisih <
                                                                    0
                                                                  ? 'font-semibold text-red-600'
                                                                  : ''
                                                        }
                                                    >
                                                        {item.selisih > 0 &&
                                                            '+'}
                                                        {item.selisih}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                                <div className="flex justify-end gap-3">
                                    <Button asChild>
                                        <Link href="/stok-opname">Kembali</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing && (
                                            <Loader2 className="animate-spin" />
                                        )}
                                        <span>Update Opname</span>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default Edit;
