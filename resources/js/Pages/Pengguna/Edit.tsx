import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import InputError from '@/components/ui/input-error';
import { Label } from '@/components/ui/label';
import Layout from '@/components/ui/layout';
import { BreadcrumbItem } from '@/types';
import { UserRolesPage } from '@/types/users';
import { Link, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kelola Pengguna', href: '#' },
    { title: 'Pengguna', href: '/user' },
    { title: 'Tambah Pengguna', href: '/user/create' },
];

const Create = ({ roles, user }: { roles: string[]; user: UserRolesPage }) => {
    const roleList = user.roles.map((role) => role.name);

    const { data, setData, put, errors, processing } = useForm({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        roles: roleList || [],
    });

    function submit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        put(`/user/${user.id}`);
    }

    return (
        <Layout breadcrumbs={breadcrumbs}>
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="rounded border p-6 shadow-xl">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <h2 className="mb-3 text-lg font-semibold">
                            Edit Pengguna
                        </h2>
                    </div>
                    <Card>
                        <CardContent>
                            <form onSubmit={submit}>
                                <div className="mb-4">
                                    <Label htmlFor="name">Nama</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        aria-invalid={!!errors.name}
                                    />
                                    <InputError message={errors.name} />
                                </div>
                                <div>
                                    <div className="mb-4">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            aria-invalid={!!errors.email}
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="mb-4">
                                        <Label htmlFor="password">
                                            Password Baru (Opsional)
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Kosongkan jika tidak ingin mengubah password"
                                            aria-invalid={!!errors.password}
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="mb-4">
                                        <Label htmlFor="password_confirmation">
                                            Konfirmasi Password Baru
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ulangi password baru"
                                            aria-invalid={
                                                !!errors.password_confirmation
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors.password_confirmation
                                            }
                                        />
                                    </div>

                                    <Label>Pilih Role</Label>
                                    <div className="my-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                                            {roles.map((role) => (
                                                <div
                                                    id={role}
                                                    className="flex items-center gap-3"
                                                >
                                                    <Checkbox
                                                        id={role}
                                                        checked={data.roles.includes(
                                                            role,
                                                        )}
                                                        onCheckedChange={(
                                                            checked,
                                                        ) => {
                                                            if (checked) {
                                                                setData(
                                                                    'roles',
                                                                    [
                                                                        ...data.roles,
                                                                        role,
                                                                    ],
                                                                );
                                                            } else {
                                                                setData(
                                                                    'roles',
                                                                    data.roles.filter(
                                                                        (r) =>
                                                                            r !==
                                                                            role,
                                                                    ),
                                                                );
                                                            }
                                                        }}
                                                    />
                                                    <Label htmlFor={role}>
                                                        {role}
                                                    </Label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="mt-4 flex justify-end gap-3">
                                        <Link href={'/user'}>
                                            <Button>Kembali</Button>
                                        </Link>
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            {processing && (
                                                <Loader2 className="animate-spin" />
                                            )}
                                            <span>Update Pengguna</span>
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

export default Create;
