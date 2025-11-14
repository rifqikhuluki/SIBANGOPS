// export interface ScanNotaResponse {
//     success: boolean;
//     data?: {
//         supplier: string;
//         tanggal: string;
//         kategori: string;
//         catatan?: string;
//         items: Array<{
//             nama: string;
//             qty: number;
//             satuan: string | null;
//             harga: number;
//         }>;
//     };
//     message?: string;
// }

// /**
//  * Scan nota image using Gemini AI
//  */
// export const scanNota = async (image: File): Promise<ScanNotaResponse> => {
//     try {
//         const formData = new FormData();
//         formData.append('image', image);

//         const response = await fetch('/pengeluaran/scan-nota', {
//             method: 'POST',
//             body: formData,
//             headers: {
//                 'X-CSRF-TOKEN':
//                     document
//                         .querySelector('meta[name="csrf-token"]')
//                         ?.getAttribute('content') || '',
//             },
//         });

//         if (!response.ok) {
//             const error = await response.json();
//             throw new Error(error.message || 'Gagal memproses gambar');
//         }

//         return await response.json();
//     } catch (error) {
//         console.error('Scan nota error:', error);
//         throw error;
//     }
// };

export interface ScanNotaResponse {
    success: boolean;
    data?: {
        supplier: string;
        tanggal: string;
        kategori: string;
        catatan?: string;
        items: Array<{
            nama: string;
            qty: number;
            satuan: string | null;
            harga: number;
        }>;
    };
    message?: string;
}

/**
 * Scan nota image using Gemini AI
 */
export const scanNota = async (image: File): Promise<ScanNotaResponse> => {
    const formData = new FormData();
    formData.append('image', image);

    try {
        const response = await fetch('/pengeluaran/scan-nota', {
            method: 'POST',
            body: formData,
            headers: {
                'X-CSRF-TOKEN':
                    document
                        .querySelector('meta[name="csrf-token"]')
                        ?.getAttribute('content') || '',
                // PENTING: paksa Laravel balas JSON, bukan HTML
                Accept: 'application/json',
            },
        });

        // Coba parse JSON; kalau gagal berarti backend ngirim HTML
        let json: any;
        try {
            json = await response.json();
        } catch {
            const text = await response.text();
            console.error('Response bukan JSON:', text);
            throw new Error(
                'Server mengirim respon tidak valid. Cek log server atau konfigurasi route /pengeluaran/scan-nota.',
            );
        }

        if (!response.ok) {
            throw new Error(
                json.message ||
                    'Gagal memproses gambar. Cek kembali format file atau hubungi admin.',
            );
        }

        if (!json.success) {
            throw new Error(
                json.message || 'Gagal memproses gambar di server.',
            );
        }

        return json as ScanNotaResponse;
    } catch (error) {
        console.error('Scan nota error:', error);
        throw error;
    }
};
