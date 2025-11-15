<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan Pemasukan - {{ $namaBulan }}</title>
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
            border-bottom: 3px solid #10b981;
            padding-bottom: 15px;
        }
        
        .header h1 {
            color: #10b981;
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
            background: #d1fae5;
            border-color: #10b981;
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
        
        .summary-value.green {
            color: #10b981;
        }
        
        .summary-sub {
            font-size: 10px;
            color: #6b7280;
            margin-top: 5px;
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
        
        .badge-cash {
            background: #d1fae5;
            color: #059669;
        }
        
        .badge-qris {
            background: #dbeafe;
            color: #2563eb;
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
        
        .metode-stats {
            margin: 20px 0;
            padding: 15px;
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 5px;
        }
        
        .metode-item {
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .metode-item:last-child {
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
        
        .produk-item {
            padding: 8px;
            margin-bottom: 8px;
            background: #f9fafb;
            border-left: 3px solid #10b981;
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
        <h1>LAPORAN PEMASUKAN</h1>
        <p>Periode: {{ $namaBulan }}</p>
        <p style="font-size: 11px;">Dicetak pada: {{ now()->format('d F Y H:i') }}</p>
    </div>

    <!-- Summary Section -->
    <div class="summary-section">
        <div class="summary-grid">
            <div class="summary-row">
                <div class="summary-item highlight">
                    <div class="summary-label">Total Pemasukan</div>
                    <div class="summary-value green">{{ 'Rp ' . number_format($summary['total'], 0, ',', '.') }}</div>
                    <div class="summary-sub">
                        {{ $summary['perubahan'] > 0 ? '+' : '' }}{{ $summary['perubahan'] }}% vs bulan lalu
                    </div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Jumlah Transaksi</div>
                    <div class="summary-value">{{ $summary['totalTransaksi'] }}</div>
                    <div class="summary-sub">transaksi berhasil</div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Rata-rata / Transaksi</div>
                    <div class="summary-value">{{ 'Rp ' . number_format($summary['rataRata'], 0, ',', '.') }}</div>
                    <div class="summary-sub">per transaksi</div>
                </div>
                
                <div class="summary-item">
                    <div class="summary-label">Hari Tertinggi</div>
                    <div class="summary-value" style="font-size: 14px;">{{ $summary['hariTertinggi']['tanggal'] }}</div>
                    <div class="summary-sub" style="color: #10b981; font-weight: bold;">
                        {{ 'Rp ' . number_format($summary['hariTertinggi']['total'], 0, ',', '.') }}
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Metode Pembayaran Stats -->
    <div class="section-title">Distribusi Metode Pembayaran</div>
    <div class="metode-stats">
        @foreach($metodeData as $metode)
        <div class="metode-item">
            <div style="display: table; width: 100%; margin-bottom: 5px;">
                <div style="display: table-row;">
                    <div style="display: table-cell; width: 50%;">
                        <strong>{{ strtoupper($metode['name']) }}</strong>
                    </div>
                    <div style="display: table-cell; width: 25%; text-align: right;">
                        {{ 'Rp ' . number_format($metode['total'], 0, ',', '.') }}
                    </div>
                    <div style="display: table-cell; width: 25%; text-align: right;">
                        <strong style="color: {{ $metode['color'] }}">{{ $metode['value'] }}%</strong>
                    </div>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: {{ $metode['value'] }}%; background: {{ $metode['color'] }};"></div>
            </div>
        </div>
        @endforeach
    </div>

    <!-- Produk Terlaris -->
    <div class="section-title">Top 10 Produk Terlaris</div>
    @foreach($produkData as $index => $produk)
    <div class="produk-item">
        <div style="display: table; width: 100%;">
            <div style="display: table-row;">
                <div style="display: table-cell; width: 5%;">
                    <strong>#{{ $index + 1 }}</strong>
                </div>
                <div style="display: table-cell; width: 45%;">
                    <strong>{{ $produk['nama'] }}</strong>
                </div>
                <div style="display: table-cell; width: 25%; text-align: right;">
                    {{ $produk['qty'] }} pcs terjual
                </div>
                <div style="display: table-cell; width: 25%; text-align: right;">
                    <strong>{{ 'Rp ' . number_format($produk['nilai'], 0, ',', '.') }}</strong>
                </div>
            </div>
        </div>
    </div>
    @endforeach

    <!-- Page Break -->
    <div class="page-break"></div>

    <!-- Detail Transaksi -->
    <div class="section-title">Detail Transaksi Penjualan</div>
    <table>
        <thead>
            <tr>
                <th style="width: 12%;">Invoice</th>
                <th style="width: 14%;">Tanggal</th>
                <th style="width: 16%;">Pelanggan</th>
                <th style="width: 32%;">Items</th>
                <th style="width: 12%;">Metode</th>
                <th style="width: 8%;" class="text-right">Qty</th>
                <th style="width: 14%;" class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($penjualan as $item)
            <tr>
                <td class="font-bold" style="color: #2563eb;">{{ $item['invoice'] }}</td>
                <td>{{ $item['tanggal'] }}</td>
                <td>{{ $item['pelanggan'] }}</td>
                <td style="font-size: 10px;">{{ $item['items'] }}</td>
                <td>
                    @php
                        $metode = strtolower($item['metode_pembayaran']);
                        $badgeClass = 'badge badge-' . $metode;
                    @endphp
                    <span class="{{ $badgeClass }}">
                        {{ strtoupper($item['metode_pembayaran']) }}
                    </span>
                </td>
                <td class="text-right">{{ $item['jumlah_item'] }}</td>
                <td class="text-right font-bold">{{ 'Rp ' . number_format($item['total'], 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr style="background: #f3f4f6; font-weight: bold;">
                <td colspan="6" class="text-right" style="padding: 12px 10px;">TOTAL KESELURUHAN:</td>
                <td class="text-right" style="padding: 12px 10px; font-size: 13px; color: #10b981;">
                    {{ 'Rp ' . number_format($summary['total'], 0, ',', '.') }}
                </td>
            </tr>
        </tfoot>
    </table>

    <!-- Footer -->
    <div class="footer">
        <p><strong>Laporan Pemasukan - {{ $namaBulan }}</strong></p>
        <p>Dokumen ini digenerate otomatis oleh sistem</p>
    </div>
</body>
</html>