<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    protected $dashboardService;

    public function __construct(DashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

     public function index(Request $request): Response
    {
        // Get filter parameters - default to today
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));
        $page = $request->input('page', 1);
        $perPage = 10;

        // Get all data for dashboard berdasarkan tanggal
        $summary = $this->dashboardService->getSummary($tanggal);
        $menuTerlaris = $this->dashboardService->getMenuTerlaris($tanggal);
        $metodePembayaran = $this->dashboardService->getMetodePembayaran($tanggal);
        $statistics = $this->dashboardService->getStatistics($tanggal);
        
        // Get paginated data pesanan
        $dataPesananPaginated = $this->dashboardService->getDataPesananPaginated(
            $tanggal, 
            'all', 
            '', 
            $perPage, 
            $page
        );

        return Inertia::render('Dashboard', [
            'tanggal' => $tanggal,
            'summary' => $summary,
            'menuTerlaris' => $menuTerlaris,
            'metodePembayaran' => $metodePembayaran,
            'dataPesanan' => $dataPesananPaginated,
            'statistics' => $statistics,
        ]);
    }


    public function getSummary(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));

        $data = $this->dashboardService->getSummary($tanggal);

        return response()->json($data);
    }

    public function getMenuTerlaris(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));
        $limit = $request->input('limit', 5);

        $data = $this->dashboardService->getMenuTerlaris($tanggal, $limit);

        return response()->json($data);
    }


    public function getMetodePembayaran(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));

        $data = $this->dashboardService->getMetodePembayaran($tanggal);

        return response()->json($data);
    }

    public function getDataPesanan(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));
        $status = $request->input('status', 'all');
        $search = $request->input('search', '');
        $perPage = $request->input('per_page', 10);
        $page = $request->input('page', 1);

        $data = $this->dashboardService->getDataPesananPaginated(
            $tanggal,
            $status,
            $search,
            $perPage,
            $page
        );

        return response()->json($data);
    }

    public function getStatistics(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));

        $data = $this->dashboardService->getStatistics($tanggal);

        return response()->json($data);
    }

    public function getAllData(Request $request): JsonResponse
    {
        $tanggal = $request->input('tanggal', now()->format('Y-m-d'));

        $data = [
            'tanggal' => $tanggal,
            'summary' => $this->dashboardService->getSummary($tanggal),
            'menu_terlaris' => $this->dashboardService->getMenuTerlaris($tanggal, 5),
            'metode_pembayaran' => $this->dashboardService->getMetodePembayaran($tanggal),
            'data_pesanan' => $this->dashboardService->getDataPesananPaginated($tanggal, 'all', '', 10, 1),
            'statistics' => $this->dashboardService->getStatistics($tanggal),
        ];

        return response()->json($data);
    }
}
