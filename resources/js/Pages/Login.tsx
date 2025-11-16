import { LoginForm } from '@/components/login-form';
import {
    FileText,
    MenuSquare,
    Package,
    ShoppingBag,
    Users,
    Wallet,
} from 'lucide-react';

export default function Page() {
    const features = [
        { icon: ShoppingBag, name: 'Kelola Pesanan' },
        { icon: MenuSquare, name: 'Kelola Menu' },
        { icon: Package, name: 'Kelola Stok' },
        { icon: Wallet, name: 'Kelola Pengeluaran' },
        { icon: Users, name: 'Kelola Pengguna' },
        { icon: FileText, name: 'Kelola Laporan' },
    ];

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-white">
            {/* Decorative Orange Accents */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Top Right Circle */}
                <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-orange-500/10" />

                {/* Bottom Left Circle */}
                <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-amber-500/8" />

                {/* Center Right Wave */}
                <div className="absolute top-1/4 right-0 h-64 w-64 rounded-full bg-orange-400/5 blur-3xl" />

                {/* Small accent dots */}
                <div className="absolute top-20 left-1/4 h-3 w-3 rounded-full bg-orange-500/30" />
                <div className="absolute right-1/3 bottom-32 h-2 w-2 rounded-full bg-amber-500/40" />
            </div>

            {/* Content */}
            <div className="relative z-10 flex min-h-screen items-center justify-between gap-12 p-6 md:p-10 lg:px-20">
                {/* Left Section - Features */}
                <div className="hidden max-w-2xl flex-1 lg:block">
                    <div className="space-y-8">
                        {/* Header with Orange Accent */}
                        <div className="space-y-3">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="h-1 w-12 rounded-full bg-orange-500" />
                                <div className="h-1 w-6 rounded-full bg-amber-400" />
                            </div>
                            <h1 className="text-5xl font-black tracking-tight text-gray-900">
                                SIBANGOPS
                            </h1>
                            <p className="text-xl font-semibold text-orange-600">
                                Sistem Informasi Bangsa Operasional
                            </p>
                        </div>

                        <p className="text-base leading-relaxed text-gray-600">
                            Sistem Informasi yang dirancang khusus dalam
                            pengelolaan operasional Kedai Kopi Bangsa yang
                            memiliki fitur sebagai berikut:
                        </p>

                        {/* Features Grid */}
                        <div className="mt-10 grid grid-cols-3 gap-4">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;
                                return (
                                    <div
                                        key={index}
                                        className="group relative flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:border-orange-200 hover:shadow-md"
                                    >
                                        <div className="rounded-xl bg-orange-50 p-3 transition-colors group-hover:bg-orange-100">
                                            <Icon className="h-6 w-6 text-orange-600" />
                                        </div>
                                        <span className="text-center text-sm font-semibold text-gray-700">
                                            {feature.name}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Mobile Header */}
                <div className="absolute top-6 right-6 left-6 lg:hidden">
                    <div className="mb-3 flex items-center gap-2">
                        <div className="h-1 w-8 rounded-full bg-orange-500" />
                        <div className="h-1 w-4 rounded-full bg-amber-400" />
                    </div>
                    <h1 className="mb-2 text-4xl font-black tracking-tight text-gray-900">
                        SIBANGOPS
                    </h1>
                    <p className="text-base font-semibold text-orange-600">
                        Sistem Informasi Bangsa Operasional
                    </p>
                </div>

                {/* Right Section - Login Form */}
                <div className="w-full max-w-md lg:max-w-lg">
                    <div className="border-gray-20 rounded-3xl border bg-white p-10 shadow-xl">
                        <LoginForm />
                    </div>
                </div>
            </div>
        </div>
    );
}
