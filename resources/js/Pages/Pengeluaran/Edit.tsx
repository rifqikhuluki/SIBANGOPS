import { Link, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
    CheckCircle,
    Loader2,
    RotateCcw,
    ScanLine,
    Trash2,
    Upload,
} from 'lucide-react';

import { scanNota } from '@/lib/api/pengeluaran';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Pengeluaran', href: '/pengeluaran' },
    { title: 'Edit Pengeluaran', href: '/pengeluaran/edit' },
];

interface PengeluaranItem {
    id: string;
    namaItem: string;
    qty: string;
    satuan: string;
    harga: string;
    qtyEnabled: boolean;
    satuanEnabled: boolean;
}

interface ScanResult {
    supplier: string;
    kategori: string;
    tanggal: string;
    catatan?: string;
    items: Array<{
        nama: string;
        qty: number;
        satuan: string | null;
        harga: number;
    }>;
}

interface EditProps {
    pengeluaran: {
        id: number;
        tanggal: string;
        kategori: string;
        supplier: string;
        catatan: string;
        input_by: string;
        bukti_foto: string | null;
        items: Array<{
            id: number;
            nama_item: string;
            qty: number | null;
            satuan: string | null;
            harga_satuan: number;
        }>;
    };
}

const Edit = ({ pengeluaran }: EditProps) => {
    const formatDateForInput = (dateString: string): string => {
        if (!dateString) return '';

        if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            return dateString;
        }

        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };
    const form = useForm({
        tanggal: formatDateForInput(pengeluaran.tanggal),
        kategori: pengeluaran.kategori,
        supplier: pengeluaran.supplier,
        catatan: pengeluaran.catatan || '',
        input_by: pengeluaran.input_by,
        bukti_foto: null as File | null,
        items: [] as Array<{
            nama_item: string;
            qty: number | null;
            satuan: string | null;
            harga_satuan: number;
        }>,
    });

    const { data, setData, errors, processing } = form;

    const [items, setItems] = useState<PengeluaranItem[]>([]);

    const [buktiFotoPreview, setBuktiFotoPreview] = useState<string | null>(
        pengeluaran.bukti_foto || null,
    );

    const [showScanDialog, setShowScanDialog] = useState(false);
    const [scanFile, setScanFile] = useState<File | null>(null);
    const [scanPreview, setScanPreview] = useState<string | null>(null);
    const [scanState, setScanState] = useState<
        'upload' | 'processing' | 'result'
    >('upload');
    const [scanProgress, setScanProgress] = useState(0);
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [scanError, setScanError] = useState<string | null>(null);

    const [submitError, setSubmitError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const scanFileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const initialItems: PengeluaranItem[] = pengeluaran.items.map(
            (item) => ({
                id: item.id.toString(),
                namaItem: item.nama_item,
                qty:
                    item.qty !== null
                        ? parseFloat(item.qty.toString()).toString()
                        : '',
                satuan: item.satuan || '',
                harga: parseFloat(item.harga_satuan.toString()).toString(),
                qtyEnabled: item.qty !== null,
                satuanEnabled: !!item.satuan,
            }),
        );
        setItems(initialItems);
    }, []);

    const addItem = (item?: Partial<PengeluaranItem>) => {
        const newItem: PengeluaranItem = {
            id: Date.now().toString() + Math.random(),
            namaItem: item?.namaItem || '',
            qty: item?.qty || '',
            satuan: item?.satuan || '',
            harga: item?.harga || '',
            qtyEnabled: !!item?.qty,
            satuanEnabled: !!item?.satuan,
        };
        setItems((prev) => [...prev, newItem]);
    };

    const removeItem = (id: string) => {
        if (window.confirm('Hapus item ini?')) {
            setItems((prev) => prev.filter((item) => item.id !== id));
        }
    };

    const updateItem = (
        id: string,
        field: keyof PengeluaranItem,
        value: any,
    ) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, [field]: value } : item,
            ),
        );
    };

    const calculateSubtotal = (item: PengeluaranItem) => {
        const qty = parseFloat(item.qty) || 1;
        const harga = parseFloat(item.harga) || 0;
        return qty * harga;
    };

    const calculateTotal = () => {
        return items.reduce((sum, item) => sum + calculateSubtotal(item), 0);
    };

    const formatCurrency = (amount: number) => {
        return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
    };

    const handleBuktiFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('bukti_foto', file);
            const reader = new FileReader();
            reader.onload = () => setBuktiFotoPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const openScanDialog = () => {
        setShowScanDialog(true);
        setScanState('upload');
        setScanFile(null);
        setScanPreview(null);
        setScanProgress(0);
        setScanResult(null);
        setScanError(null);
    };

    const closeScanDialog = () => {
        setShowScanDialog(false);
        setScanState('upload');
        setScanFile(null);
        setScanPreview(null);
        setScanProgress(0);
        setScanResult(null);
        setScanError(null);
    };

    const handleScanFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setScanFile(file);
            const reader = new FileReader();
            reader.onload = () => setScanPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleScanFileDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            setScanFile(file);
            const reader = new FileReader();
            reader.onload = () => setScanPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const processWithAI = async () => {
        if (!scanFile) {
            setScanError('Silakan pilih foto nota terlebih dahulu.');
            return;
        }

        setScanState('processing');
        setScanProgress(0);
        setScanError(null);

        const interval = setInterval(() => {
            setScanProgress((prev) => {
                if (prev >= 95) {
                    clearInterval(interval);
                    return 95;
                }
                return prev + Math.random() * 15;
            });
        }, 200);

        try {
            const response = await scanNota(scanFile);

            clearInterval(interval);
            setScanProgress(100);

            if (!response.success || !response.data) {
                throw new Error(
                    response.message || 'Gagal memproses nota dengan AI',
                );
            }

            const dataRes = response.data;
            const mappedResult: ScanResult = {
                supplier: dataRes.supplier,
                kategori: dataRes.kategori,
                tanggal: dataRes.tanggal,
                catatan: dataRes.catatan || '',
                items: dataRes.items.map((it) => ({
                    nama: it.nama,
                    qty: it.qty,
                    satuan: it.satuan,
                    harga: it.harga,
                })),
            };

            setScanResult(mappedResult);
            setScanState('result');
        } catch (error: any) {
            console.error('Scan nota gagal:', error);
            clearInterval(interval);
            setScanProgress(0);
            setScanState('upload');
            setScanError(
                error?.message || 'Terjadi kesalahan saat memproses nota.',
            );
        }
    };

    const applyScanResult = () => {
        if (!scanResult) return;

        setData('tanggal', scanResult.tanggal);
        setData('kategori', scanResult.kategori);
        setData('supplier', scanResult.supplier);
        setData('catatan', scanResult.catatan || '');

        const newItems: PengeluaranItem[] = scanResult.items.map((item) => ({
            id: Date.now().toString() + Math.random(),
            namaItem: item.nama,
            qty: String(item.qty ?? ''),
            satuan: item.satuan || '',
            harga: String(item.harga),
            qtyEnabled: item.qty != null,
            satuanEnabled: !!item.satuan,
        }));

        setItems(newItems);
        closeScanDialog();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitError(null);

        if (items.length === 0) {
            setSubmitError(
                'Minimal harus ada 1 item pengeluaran sebelum disimpan.',
            );
            return;
        }

        const payloadItems = items.map((item) => ({
            nama_item: item.namaItem,
            qty: item.qtyEnabled && item.qty !== '' ? Number(item.qty) : null,
            satuan:
                item.satuanEnabled && item.satuan !== '' ? item.satuan : null,
            harga: Number(item.harga),
        }));

        form.transform((data) => ({
            ...data,
            items: payloadItems,
            _method: 'PUT',
        }));

        form.post(`/pengeluaran/${pengeluaran.id}`, {
            forceFormData: true,
            onFinish: () => {
                form.transform((data) => data);
            },
        });
    };

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5">
                        <h2 className="mb-3 text-lg font-semibold">
                            Tambah Pengeluaran
                        </h2>
                    </div>

                    {submitError && (
                        <Alert className="mb-4 border-red-200 bg-red-50 text-red-800">
                            <AlertDescription>{submitError}</AlertDescription>
                        </Alert>
                    )}

                    {errors.items && (
                        <Alert className="mb-4 border-red-200 bg-red-50 text-red-800">
                            <AlertDescription>{errors.items}</AlertDescription>
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Card className="mb-5">
                            <CardContent>
                                <div className="mb-4">
                                    <Label
                                        className="mb-2"
                                        htmlFor="opname_date"
                                    >
                                        Tanggal Pengeluaran
                                    </Label>
                                    <Input
                                        id="opname_date"
                                        type="date"
                                        value={data.tanggal}
                                        onChange={(e) =>
                                            setData('tanggal', e.target.value)
                                        }
                                        required
                                    />
                                    {errors.tanggal && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.tanggal}
                                        </p>
                                    )}
                                </div>

                                <div className="mb-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <Label className="mb-2">
                                            Kategori Pengeluaran
                                        </Label>
                                        <Select
                                            value={data.kategori}
                                            onValueChange={(value) =>
                                                setData('kategori', value)
                                            }
                                        >
                                            <SelectTrigger className="w-full">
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
                                                <SelectItem value="Gaji">
                                                    Gaji
                                                </SelectItem>
                                                <SelectItem value="Lainnya">
                                                    Lainnya
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.kategori && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.kategori}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <Label
                                            className="mb-2"
                                            htmlFor="supplier"
                                        >
                                            Supplier
                                        </Label>
                                        <Input
                                            id="supplier"
                                            type="text"
                                            placeholder="Masukkan nama supplier"
                                            value={data.supplier}
                                            onChange={(e) =>
                                                setData(
                                                    'supplier',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                        {errors.supplier && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.supplier}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-4 grid grid-cols-1 gap-6 md:grid-cols-1">
                                    <div>
                                        <Label
                                            className="mb-2"
                                            htmlFor="input_by"
                                        >
                                            Diinput Oleh
                                        </Label>
                                        <Input
                                            id="input_by"
                                            type="text"
                                            placeholder="Nama / username"
                                            value={data.input_by}
                                            onChange={(e) =>
                                                setData(
                                                    'input_by',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                        {errors.input_by && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.input_by}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <Label className="mb-2">Catatan</Label>
                                    <Textarea
                                        placeholder="Tambahkan catatan"
                                        value={data.catatan}
                                        onChange={(e) =>
                                            setData('catatan', e.target.value)
                                        }
                                        rows={3}
                                    />
                                    {errors.catatan && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.catatan}
                                        </p>
                                    )}
                                </div>

                                <div className="mb-2">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Bukti Foto (Opsional)
                                    </label>
                                    <div className="flex items-center gap-3">
                                        {buktiFotoPreview && (
                                            <img
                                                src={`/storage/${buktiFotoPreview}`}
                                                alt="Bukti"
                                                className="h-24 w-24 rounded-lg border border-gray-200 object-cover"
                                            />
                                        )}
                                        <label className="flex-1 cursor-pointer">
                                            <div className="rounded-lg border-2 border-dashed border-gray-300 p-4 text-center transition-colors hover:border-gray-500">
                                                <Upload className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                <p className="text-sm text-gray-600">
                                                    Klik untuk upload foto
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    JPG, PNG (Max. 5MB)
                                                </p>
                                            </div>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleBuktiFotoChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                    {errors.bukti_foto && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.bukti_foto}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <div className="mb-5">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-lg font-semibold">
                                    Detail Item Pengeluaran
                                </h2>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={openScanDialog}
                                    >
                                        <ScanLine className="mr-2 h-4 w-4" />
                                        Scan Nota
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => addItem()}
                                    >
                                        Tambah Item Manual
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <Card>
                            <CardContent>
                                <div className="space-y-4">
                                    {items.map((item, index) => (
                                        <ItemCard
                                            key={item.id}
                                            item={item}
                                            index={index}
                                            onUpdate={updateItem}
                                            onRemove={removeItem}
                                            calculateSubtotal={
                                                calculateSubtotal
                                            }
                                            formatCurrency={formatCurrency}
                                        />
                                    ))}
                                </div>

                                {items.length === 0 && (
                                    <div className="py-12 text-center text-gray-500">
                                        <Upload className="mx-auto mb-3 h-12 w-12" />
                                        <p className="font-medium">
                                            Belum ada item
                                        </p>
                                        <p className="mt-1 text-sm">
                                            Klik "Tambah Item Manual" atau "Scan
                                            Nota"
                                        </p>
                                    </div>
                                )}

                                <div className="mt-6 flex items-center justify-between border-t pt-4">
                                    <div className="text-sm text-gray-600">
                                        Total Pengeluaran
                                    </div>
                                    <div className="text-lg font-semibold">
                                        {formatCurrency(calculateTotal())}
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-end gap-3 border-t pt-6">
                                    <Button type="button" asChild>
                                        <Link href="/pengeluaran">Kembali</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Update Pengeluaran
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </div>
            </div>

            <ScanDialog
                open={showScanDialog}
                scanState={scanState}
                scanPreview={scanPreview}
                scanProgress={scanProgress}
                scanResult={scanResult}
                scanError={scanError}
                scanFileInputRef={scanFileInputRef}
                onClose={closeScanDialog}
                onFileChange={handleScanFileChange}
                onFileDrop={handleScanFileDrop}
                onRemoveFile={() => {
                    setScanFile(null);
                    setScanPreview(null);
                }}
                onProcess={processWithAI}
                onRetry={() => {
                    setScanState('upload');
                    setScanProgress(0);
                    setScanResult(null);
                    setScanError(null);
                }}
                onApply={applyScanResult}
                formatCurrency={formatCurrency}
            />
        </Layout>
    );
};

const ItemCard: React.FC<{
    item: PengeluaranItem;
    index: number;
    onUpdate: (id: string, field: keyof PengeluaranItem, value: any) => void;
    onRemove: (id: string) => void;
    calculateSubtotal: (item: PengeluaranItem) => number;
    formatCurrency: (amount: number) => string;
}> = ({
    item,
    index,
    onUpdate,
    onRemove,
    calculateSubtotal,
    formatCurrency,
}) => {
    return (
        <div className="rounded-lg border border-gray-200 p-4">
            <div className="mb-3 flex items-start justify-between">
                <h4 className="font-semibold text-gray-900">
                    Item {index + 1}
                </h4>
                <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="text-red-600 hover:text-red-800"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
                <div>
                    <Label className="mb-1 block text-sm font-medium">
                        Nama Item
                    </Label>
                    <Input
                        type="text"
                        required
                        placeholder="Contoh: Kopi Arabica"
                        value={item.namaItem}
                        onChange={(e) =>
                            onUpdate(item.id, 'namaItem', e.target.value)
                        }
                    />
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <div className="mb-1 flex items-center justify-between">
                            <Label className="text-sm font-medium">Qty</Label>
                            <ToggleSwitch
                                checked={item.qtyEnabled}
                                onChange={(checked) =>
                                    onUpdate(item.id, 'qtyEnabled', checked)
                                }
                            />
                        </div>
                        <Input
                            type="number"
                            step="0.01"
                            placeholder="0"
                            value={item.qty}
                            disabled={!item.qtyEnabled}
                            onChange={(e) =>
                                onUpdate(item.id, 'qty', e.target.value)
                            }
                            className={`w-full rounded-md border ${
                                !item.qtyEnabled ? 'bg-gray-200' : ''
                            }`}
                        />
                    </div>

                    <div>
                        <div className="mb-1 flex items-center justify-between">
                            <Label className="text-sm font-medium">
                                Satuan
                            </Label>
                            <ToggleSwitch
                                checked={item.satuanEnabled}
                                onChange={(checked) =>
                                    onUpdate(item.id, 'satuanEnabled', checked)
                                }
                            />
                        </div>
                        <Input
                            type="text"
                            placeholder="Kg"
                            value={item.satuan}
                            disabled={!item.satuanEnabled}
                            onChange={(e) =>
                                onUpdate(item.id, 'satuan', e.target.value)
                            }
                            className={`w-full rounded-md border ${
                                !item.satuanEnabled ? 'bg-gray-200' : ''
                            }`}
                        />
                    </div>

                    <div>
                        <Label className="mb-1 text-sm font-medium">
                            Harga
                        </Label>
                        <Input
                            type="number"
                            required
                            step="0.01"
                            placeholder="0"
                            value={item.harga}
                            onChange={(e) =>
                                onUpdate(item.id, 'harga', e.target.value)
                            }
                            className="w-full rounded-md border"
                        />
                    </div>
                </div>

                <div>
                    <Label className="mb-1 text-sm font-medium">Subtotal</Label>
                    <Input
                        type="text"
                        readOnly
                        value={formatCurrency(calculateSubtotal(item))}
                        className="w-full rounded-md border"
                    />
                </div>
            </div>
        </div>
    );
};

const ToggleSwitch: React.FC<{
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
}> = ({ checked, onChange, label }) => {
    return (
        <div className="flex items-center space-x-2">
            <Switch
                id="toggle-switch"
                checked={checked}
                onCheckedChange={onChange}
            />
            {label && (
                <Label htmlFor="toggle-switch" className="cursor-pointer">
                    {label}
                </Label>
            )}
        </div>
    );
};

const ScanDialog: React.FC<any> = ({
    open,
    scanState,
    scanPreview,
    scanProgress,
    scanResult,
    scanError,
    scanFileInputRef,
    onClose,
    onFileChange,
    onFileDrop,
    onRemoveFile,
    onProcess,
    onRetry,
    onApply,
    formatCurrency,
}) => {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <ScanLine className="h-6 w-6" />
                        Scan Nota
                    </DialogTitle>
                    <DialogDescription>
                        Upload foto nota untuk ekstrak data otomatis
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-4 space-y-4">
                    {scanError && (
                        <Alert className="border-red-200 bg-red-50 text-red-800">
                            <AlertDescription>{scanError}</AlertDescription>
                        </Alert>
                    )}

                    {scanState === 'upload' && (
                        <div className="space-y-4">
                            {!scanPreview ? (
                                <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={onFileDrop}
                                    onClick={() =>
                                        scanFileInputRef.current?.click()
                                    }
                                    className="cursor-pointer rounded-lg border-2 border-dashed p-12 text-center transition-colors hover:border-gray-500 hover:bg-gray-100"
                                >
                                    <Upload className="mx-auto mb-4 h-16 w-16 text-gray-500" />
                                    <p className="mb-2 text-lg font-semibold text-gray-500">
                                        Upload Foto Nota
                                    </p>
                                    <p className="mb-4 text-sm text-gray-600">
                                        Klik atau drag & drop foto nota di sini
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        JPG, PNG (Max. 5MB)
                                    </p>
                                    <input
                                        ref={scanFileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={onFileChange}
                                        className="hidden"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <Card>
                                        <CardContent className="p-4">
                                            <img
                                                src={scanPreview}
                                                alt="Preview"
                                                className="max-h-96 w-full rounded-lg object-contain"
                                            />
                                        </CardContent>
                                    </Card>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="destructive"
                                            onClick={onRemoveFile}
                                            className="flex-1"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Hapus
                                        </Button>
                                        <Button
                                            onClick={onProcess}
                                            className="flex-1"
                                        >
                                            <ScanLine className="mr-2 h-4 w-4" />
                                            Proses dengan AI
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <Alert className="border-blue-200 bg-blue-50">
                                <AlertDescription>
                                    <h4 className="mb-2 text-sm font-semibold text-blue-900">
                                        Tips untuk hasil terbaik:
                                    </h4>
                                    <ul className="ml-6 space-y-1 text-xs text-blue-800">
                                        <li>
                                            • Pastikan foto nota jelas dan tidak
                                            blur
                                        </li>
                                        <li>
                                            • Gunakan pencahayaan yang cukup
                                        </li>
                                        <li>
                                            • Seluruh nota terlihat dalam frame
                                        </li>
                                        <li>
                                            • Hindari bayangan atau pantulan
                                            cahaya
                                        </li>
                                    </ul>
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}

                    {scanState === 'processing' && (
                        <div className="py-12 text-center">
                            <Loader2 className="mx-auto mb-4 h-16 w-16 animate-spin" />
                            <p className="mb-2 text-lg font-semibold text-gray-900">
                                Memproses Nota...
                            </p>
                            <p className="mb-4 text-sm text-gray-600">
                                AI sedang mengekstrak data dari foto nota
                            </p>
                            <Progress
                                value={scanProgress}
                                className="mx-auto max-w-md"
                            />
                            <p className="mt-2 text-xs text-gray-500">
                                {Math.round(scanProgress)}%
                            </p>
                        </div>
                    )}

                    {scanState === 'result' && scanResult && (
                        <div className="space-y-4">
                            <Alert className="border-green-200 bg-green-50">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <AlertDescription>
                                    <p className="font-semibold text-green-800">
                                        Scan Berhasil!
                                    </p>
                                    <p className="text-sm text-green-700">
                                        Data telah diekstrak. Periksa dan
                                        sesuaikan jika diperlukan.
                                    </p>
                                </AlertDescription>
                            </Alert>

                            <Card>
                                <CardContent className="p-4">
                                    <h4 className="mb-3 font-semibold text-gray-900">
                                        Data yang Terdeteksi{' '}
                                        <span className="text-sm text-gray-600">
                                            ({scanResult.items.length} item)
                                        </span>
                                    </h4>
                                    <div className="max-h-64 space-y-2 overflow-y-auto">
                                        {scanResult.items.map(
                                            (
                                                item: {
                                                    nama: string;
                                                    qty: number;
                                                    satuan: string | null;
                                                    harga: number;
                                                },
                                                idx: number,
                                            ) => (
                                                <Card key={idx}>
                                                    <CardContent className="flex items-center justify-between p-3">
                                                        <div className="flex-1">
                                                            <p className="text-sm font-semibold text-gray-900">
                                                                {item.nama}
                                                            </p>
                                                            <p className="text-xs text-gray-600">
                                                                {item.qty}{' '}
                                                                {item.satuan ||
                                                                    ''}
                                                                {' × '}
                                                                {formatCurrency(
                                                                    item.harga,
                                                                )}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-sm font-semibold text-gray-900">
                                                                {formatCurrency(
                                                                    (item.qty ||
                                                                        1) *
                                                                        item.harga,
                                                                )}
                                                            </p>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex gap-3">
                                <Button variant="outline" onClick={onRetry}>
                                    <RotateCcw className="mr-2 h-4 w-4" />
                                    Scan Ulang
                                </Button>
                                <Button
                                    onClick={onApply}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Gunakan Data Ini
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default Edit;
