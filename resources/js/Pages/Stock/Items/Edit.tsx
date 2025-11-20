import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import InputError from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { BreadcrumbItem } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Stok', href: '' },
    { title: 'Stock Items', href: '/stok-items' },
    { title: 'Edit Items', href: '/stok-items/edit' },
];

interface ItemType {
    id: number;
    nama_bahan: string;
    kategori: string;
    satuan: string;
    stok_minimal: number;
    is_active: boolean;
}

const Edit = ({ item }: { item: ItemType }) => {
    const { data, setData, put, errors, processing } = useForm({
        nama_bahan: item.nama_bahan,
        kategori: item.kategori,
        satuan: item.satuan,
        stok_minimal: item.stok_minimal,
        is_active: item.is_active,
    });

    function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        put(`/stok-items/${item.id}`);
    }

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        if (value === '') {
            setData('stok_minimal', 0);
            return;
        }

        const numValue = Number(value);

        if (!isNaN(numValue) && numValue >= 0) {
            setData('stok_minimal', numValue);
        }
    };
    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <h2 className="text-lg font-semibold">Edit Item</h2>
                    </div>

                    {/*Form*/}
                    <Card>
                        <CardContent>
                            <form onSubmit={handleFormSubmit}>
                                <div className="mb-4">
                                    <Label htmlFor="nama_bahan">
                                        Nama Item
                                    </Label>
                                    <Input
                                        id="nama_bahan"
                                        type="text"
                                        placeholder="Masukkan nama item"
                                        value={data.nama_bahan}
                                        onChange={(e) =>
                                            setData(
                                                'nama_bahan',
                                                e.target.value,
                                            )
                                        }
                                        aria-invalid={!!errors.nama_bahan}
                                    />
                                    <InputError message={errors.nama_bahan} />
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div className="mb-4">
                                        <label htmlFor="kategori">
                                            Kategori
                                        </label>
                                        <Select
                                            value={data.kategori}
                                            onValueChange={(e) =>
                                                setData('kategori', e)
                                            }
                                        >
                                            <SelectTrigger
                                                id="kategori"
                                                className="w-full"
                                                aria-invalid={!!errors.kategori}
                                            >
                                                <SelectValue placeholder="Pilih kategori" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Biji Kopi">
                                                    Biji Kopi
                                                </SelectItem>
                                                <SelectItem value="Susu">
                                                    Susu
                                                </SelectItem>
                                                <SelectItem value="Gula">
                                                    Gula
                                                </SelectItem>
                                                <SelectItem value="Bubuk">
                                                    Bubuk
                                                </SelectItem>
                                                <SelectItem value="Sirup">
                                                    Sirup
                                                </SelectItem>
                                                <SelectItem value="Cup">
                                                    Cup
                                                </SelectItem>
                                                <SelectItem value="Packaging">
                                                    Packaging
                                                </SelectItem>
                                                <SelectItem value="Topping">
                                                    Topping
                                                </SelectItem>
                                                <SelectItem value="Item Lainya">
                                                    Item Lainya
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="mb-4">
                                        <label htmlFor="satuan">Satuan</label>
                                        <Select
                                            value={data.satuan}
                                            onValueChange={(e) =>
                                                setData('satuan', e)
                                            }
                                        >
                                            <SelectTrigger
                                                id="satuan"
                                                className="w-full"
                                                aria-invalid={!!errors.satuan}
                                            >
                                                <SelectValue placeholder="Pilih satuan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="kg">
                                                    Kg
                                                </SelectItem>
                                                <SelectItem value="g">
                                                    G
                                                </SelectItem>
                                                <SelectItem value="l">
                                                    L
                                                </SelectItem>
                                                <SelectItem value="ml">
                                                    Ml
                                                </SelectItem>
                                                <SelectItem value="pcs">
                                                    Pcs
                                                </SelectItem>
                                                <SelectItem value="box">
                                                    Box
                                                </SelectItem>
                                                <SelectItem value="pack">
                                                    Pack
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.satuan} />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="stok minimal">
                                        Stok Minimal
                                    </label>
                                    <Input
                                        type="number"
                                        placeholder="Masukkan harga menu"
                                        id="stok_minimal"
                                        min="0"
                                        value={
                                            data.stok_minimal === 0
                                                ? ''
                                                : data.stok_minimal
                                        }
                                        onChange={handleNumberChange}
                                        className={
                                            errors.stok_minimal
                                                ? 'border-red-500'
                                                : ''
                                        }
                                    />
                                    <InputError message={errors.stok_minimal} />
                                </div>

                                <div className="mb-4">
                                    <label
                                        htmlFor="is_active"
                                        className="mb-2 block font-medium"
                                    >
                                        Is Active
                                    </label>

                                    <div className="flex items-center gap-6">
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="is_active"
                                                value="1"
                                                checked={
                                                    data.is_active === true
                                                }
                                                onChange={() =>
                                                    setData('is_active', true)
                                                }
                                                className="accent-primary"
                                            />
                                            Aktif
                                        </label>

                                        <label className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="is_active"
                                                value="0"
                                                checked={
                                                    data.is_active === false
                                                }
                                                onChange={() =>
                                                    setData('is_active', false)
                                                }
                                                className="accent-primary"
                                            />
                                            Non Aktif
                                        </label>
                                        <InputError
                                            message={errors.is_active}
                                        />
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <Button asChild>
                                            <Link href="/stok-items">
                                                Kembali
                                            </Link>
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing && (
                                                <Loader2 className="animate-spin" />
                                            )}
                                            <span>Update Item</span>
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
};

export default Edit;
