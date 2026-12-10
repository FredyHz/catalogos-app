import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../config/prisma';

const registerSchema = z.object({
  email: z
    .string({ required_error: 'Falta el correo' })
    .trim()
    .toLowerCase()
    .email('El correo no es válido')
    .max(254, 'El correo es demasiado largo'),
  password: z
    .string({ required_error: 'Falta la contraseña' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(72, 'La contraseña es demasiado larga (máximo 72 caracteres)'),
  name: z.string({ required_error: 'Falta el nombre' }).trim().min(1, 'Falta el nombre').max(100, 'El nombre es demasiado largo'),
  businessName: z.string().trim().max(120, 'El nombre del negocio es demasiado largo').optional(),
});

// En el login no se exige el largo mínimo: así siguen entrando las cuentas viejas
const loginSchema = z.object({
  email: z.string({ required_error: 'Falta el correo' }).trim().toLowerCase().email('El correo no es válido').max(254),
  password: z.string({ required_error: 'Falta la contraseña' }).min(1, 'Falta la contraseña').max(200),
});

function firstError(err: z.ZodError) {
  return err.issues[0]?.message || 'Datos inválidos';
}

export async function register(req: Request, res: Response) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: firstError(parsed.error) });
    }
    const { email, password, name, businessName } = parsed.data;

    // Sin importar mayúsculas: "Ana@x.com" y "ana@x.com" son la misma cuenta
    const existing = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Ese correo ya esta registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, businessName },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: '7d',
    });

    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, businessName: user.businessName },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al registrar usuario' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: firstError(parsed.error) });
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales invalidas' });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, {
      expiresIn: '7d',
    });

    return res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, businessName: user.businessName },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al iniciar sesion' });
  }
}