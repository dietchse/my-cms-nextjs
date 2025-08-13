// lib/validation.js
import { z } from 'zod';

export const userRegisterSchema = z.object({
  name: z.string().min(1, 'Nama tidak boleh kosong.'),
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(8, 'Kata sandi harus minimal 8 karakter.'),
});

export const userLoginSchema = z.object({
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(1, 'Kata sandi tidak boleh kosong.'),
});