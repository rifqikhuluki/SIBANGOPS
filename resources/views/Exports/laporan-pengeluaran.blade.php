<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Pengeluaran - {{ $namaBulan }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Arial', sans-serif;
            font-size: 12px;
            color: #333;
            padding: 20px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #ef4444;
            padding-bottom: 15px;
        }
        
        .header h1 {
            color: #ef4444;
            font-size: 24px;
            margin-bottom: 5px;
        }
        
        .header p {
            color: #666;
            font-size: 14px;
        }
        
        .summary-section {
            margin-bottom: 25px;
        }
        
        .summary-grid {
            display: table;
            width: 100%;
            margin-bottom: 20px;
        }
        
        .summary-row {
            display: table-row;
        }
        
        .summary-item {
            display: table-cell;
            width: 25%;
            padding: 15px;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
        }
        
        .summary-item.highlight {
            background: #fee2e2;
            border-color: #ef4444;
        }
        
        .summary-label {
            font-size: 11px;
            color: #6b7280;
            margin-bottom: 5px;
        }
        
        .summary-value {
            font-size: 18px;
            font-weight: bold;
            color: #1f2937;
        }
        
        .summary-value.red {
            color: #ef4444;
        }
        
        .summary-sub {
            font-size: 10px;
            color: #6b7280;
            margin-top: 5px;
        }
        
        .alert-box {
            background: #fef3c7;
            border: 2px solid #f59e0b;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
        }
        
        .alert-box h4 {
            color: #92400e;
            font-size: 14px;
            margin-bottom: 5px;
        }
        
        .alert-box p {
            color: #78350f;
            font-size: 11px;
            line-height: 1.5;
        }
        
        .section-title {
            font-size: 16px;
            font-weight: bold;
            color: #1f2937;
            margin: 20px 0 10px 0;
            padding-bottom: 5px;
            border-bottom: 2px solid #e5e7eb;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        
        table thead {
            background: #f3f4f6;
        }
        
        table th {
            padding: 10px;
            text-align: left;
            font-weight: bold;
            color: #374151;
            border-bottom: 2px solid #d1d5db;
            font-size: 11px;
        }
        
        table td {
            padding: 8px 10px;
            border-bottom: 1px solid #e5e7eb;
            font-size: 11px;
        }
        
        table tbody tr:nth-child(even) {
            background: #f9fafb;
        }
        
        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 600;
        }
        
        .badge-bahan-baku {
            background: #fee2e2;
            color: #dc2626;
        }
        
        .badge-gaji {
            background: #fef3c7;
            color: #d97706;
        }
        
        .badge-operasional {
            background: #dbeafe;
            color: #2563eb;
        }
        
        .badge-marketing {
            background: #ede9fe;
            color: #7c3aed;
        }
        
        .badge-sewa {
            background: #d1fae5;
            color: #059669;
        }
        
        .badge-listrik {
            background: #fed7aa;
            color: #ea580c;
        }
        
        .badge-air {
            background: #cffafe;
            color: #0891b2;
        }
        
        .badge-internet {
            background: #e0e7ff;
            color: #4f46e5;
        }
        
        .badge-peralatan {
            background: #ecfccb;
            color: #65a30d;
        }
        
        .badge-maintenance {
            background: #f1f5f9;
            color: #475569;
        }
        
        .badge-lainnya {
            background: #f3f4f6;
            color: #6b7280;
        }
        
        .text-right {
            text-align: right;
        }
        
        .text-center {
            text-align: center;
        }
        
        .font-bold {
            font-weight: bold;
        }
        
        .kategori-stats {
            margin: 20px 0;
            padding: 15px;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
        }
        
        .kategori-item {
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .kategori-item:last-child {
            border-bottom: none;
            margin-bottom: 0;
        }
        
        .progress-bar {
            height: 8px;
            background: #e5e7eb;
            border-radius: 4px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            border-radius: 4px;
        }
        
        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            font-size: 10px;
            color: #6b7280;
        }
        
        .page-break {
            page-break-after: always;
        }
    </style>
</head>
<body>
    <!-- Header -->
    <div class="header">
        <h1>LAPORAN PENGELUARAN</h1>
        <p>Periode: {{ $namaBulan }}</p>
        <p style="font-size: 11px;">Dicetak pada: {{ now()->format('d F Y H:i') }}</p>
    </div>

    <!-- Summary Section -->
    <div class="summary-section">
        <div class="summary-grid">
            <div class="summary-row">
                <div class="summary-item highlight">
                    <div class="summary-label">Total Pengeluaran</div>
                    <div class="summary-value red">{{ 'Rp ' . number_format($summary['total'], 0, ',', '.') }}</div>
                    <div class="summary-sub">
                        {{ $summary['perubahan'] > 0 ? '+' : '' }}{{ $summary['perubahan'] }}% vs bulan lalu
                    </div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Jumlah Transaksi</div>
                    <div class="summary-value">{{ $summary['totalTransaksi'] }}</div>
                    <div class="summary-sub">transaksi pengeluaran</div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Rata-rata / Transaksi</div>
                    <div class="summary-value">{{ 'Rp ' . number_format($summary['rataRata'], 0, ',', '.') }}</div>
                    <div class="summary-sub">per transaksi</div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Kategori Terbesar</div>
                    <div class="summary-value" style="font-size: 14px;">{{ $summary['kategoriTerbesar']['nama'] }}</div>
                    <div class="summary-sub" style="color: #ef4444; font-weight: bold;">
                        {{ 'Rp ' . number_format($summary['kategoriTerbesar']['total'], 0, ',', '.') }} ({{ $summary['kategoriTerbesar']['persentase'] }}%)
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Breakdown Kategori -->
    <div class="section-title">Breakdown Kategori Pengeluaran</div>
    <div class="kategori-stats">
        @foreach($kategoriData as $kategori)
        <div class="kategori-item">
            <div style="display: table; width: 100%; margin-bottom: 5px;">
                <div style="display: table-row;">
                    <div style="display: table-cell; width: 50%;">
                        <strong>{{ $kategori['name'] }}</strong>
                    </div>
                    <div style="display: table-cell; width: 25%; text-align: right;">
                        {{ 'Rp ' . number_format($kategori['total'], 0, ',', '.') }}
                    </div>
                    <div style="display: table-cell; width: 25%; text-align: right;">
                        <strong style="color: {{ $kategori['color'] }}">{{ $kategori['value'] }}%</strong>
                    </div>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: {{ $kategori['value'] }}%; background: {{ $kategori['color'] }};"></div>
            </div>
        </div>
        @endforeach
    </div>

    <!-- Page Break -->
    <div class="page-break"></div>

    <!-- Detail Transaksi -->
    <div class="section-title">Detail Transaksi Pengeluaran</div>
    <table>
        <thead>
            <tr>
                <th style="width: 14%;">Tanggal</th>
                <th style="width: 14%;">Kategori</th>
                <th style="width: 16%;">Supplier</th>
                <th style="width: 30%;">Keterangan</th>
                <th style="width: 8%;" class="text-center">Qty</th>
                <th style="width: 18%;" class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($pengeluaran as $item)
            <tr>
                <td>{{ $item['tanggal'] ?? '-' }}</td>
                <td>
                    @php
                        $kategoriNama = $item['kategori'] ?? '-';
                        $kategoriSlug = str_replace(' ', '-', strtolower($kategoriNama));
                    @endphp
                    <span class="badge badge-{{ $kategoriSlug }}">
                        {{ $kategoriNama }}
                    </span>
                </td>
                <td>{{ $item['supplier'] ?? '-' }}</td>
                <td style="font-size: 10px;">{{ $item['keterangan'] ?? '-' }}</td>
                <td class="text-center">{{ $item['jumlah_item'] ?? 1 }}</td>
                <td class="text-right font-bold">{{ 'Rp ' . number_format($item['jumlah'] ?? 0, 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr style="background: #f3f4f6; font-weight: bold;">
                <td colspan="5" class="text-right" style="padding: 12px 10px;">TOTAL PENGELUARAN:</td>
                <td class="text-right" style="padding: 12px 10px; font-size: 13px; color: #ef4444;">
                    {{ 'Rp ' . number_format($summary['total'], 0, ',', '.') }}
                </td>
            </tr>
        </tfoot>
    </table>

    <!-- Footer -->
    <div class="footer">
        <p><strong>Laporan Pengeluaran - {{ $namaBulan }}</strong></p>
        <p>Dokumen ini digenerate otomatis oleh sistem</p>
    </div>
</body>
</html>