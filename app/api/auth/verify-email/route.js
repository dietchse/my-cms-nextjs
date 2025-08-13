// app/api/auth/verify-email/route.js
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
        return NextResponse.json({ error: 'Token tidak ditemukan.' }, { status: 400 });
    }

    try {
        const user = await prisma.user.findFirst({ where: { verificationToken: token } });

        if (!user) {
            return NextResponse.json({ error: 'Token tidak valid atau sudah digunakan.' }, { status: 404 });
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerified: new Date(),
                verificationToken: null, // Hapus token setelah verifikasi
            },
        });

        // Alihkan pengguna ke halaman sukses
        return NextResponse.redirect(`${process.env.NEXTAUTH_URL}/verification-success`);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Terjadi kesalahan pada server.' }, { status: 500 });
    }
}