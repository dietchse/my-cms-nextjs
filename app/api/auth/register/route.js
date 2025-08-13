// app/api/auth/register/route.js (kode yang sudah diperbarui)
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { userRegisterSchema } from '@/lib/validation';
import prisma from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/mailService';
import crypto from 'crypto';

export async function POST(req) {
  const body = await req.json();

  // Validasi input dengan Zod
  const validation = userRegisterSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json({ errors: validation.error.issues }, { status: 400 });
  }

  const { name, email, password } = validation.data;

  // Cek apakah email sudah terdaftar
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 409 });
  }

  // Hash kata sandi
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Buat token verifikasi unik dan aman
  const verificationToken = crypto.randomBytes(32).toString('hex');

  try {
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        verificationToken: verificationToken,
      },
    });

    // Kirim email verifikasi
    await sendVerificationEmail(newUser.email, verificationToken);

    return NextResponse.json({ message: 'Registrasi berhasil. Silakan cek email Anda untuk verifikasi.' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server.' }, { status: 500 });
  }
}