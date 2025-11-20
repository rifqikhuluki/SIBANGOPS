<?php

namespace App\Providers;

use App\Services\GeminiScanService;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(GeminiScanService::class, function ($app) {
            return new GeminiScanService();
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (env('APP_ENV') === 'production')
        URL::forceScheme('https');
    }
}
