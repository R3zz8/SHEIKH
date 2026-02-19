import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, validatePassword } from '@/lib/auth/password';
import { sendPasswordResetEmail, isEmailRateLimited } from '@/lib/email/sendEmail';
import { logAudit } from '@/lib/actions/auth/audit';
import { verifyCsrfToken } from '@/lib/auth/csrf';
import crypto from 'crypto';
import { z } from 'zod';

const requestResetSchema = z.object({
  email: z.string().email('Invalid email format'),
  csrfToken: z.string().min(1, 'CSRF token is required'),
});

const executeResetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(1, 'New password is required'),
  csrfToken: z.string().min(1, 'CSRF token is required'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Check which flow it is based on body fields
    if (body.email && !body.token) {
      // --- Request Reset flow ---
      const validation = requestResetSchema.safeParse(body);
      if (!validation.success) {
        const message = validation.error.errors[0]?.message ?? 'Invalid request data';
        return NextResponse.json(
          { success: false, message },
          { status: 400 }
        );
      }

      const { email, csrfToken } = validation.data;

      try {
        await verifyCsrfToken(csrfToken);
      } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message || 'CSRF verification failed' }, { status: 403 });
      }

      if (isEmailRateLimited(email)) {
        return NextResponse.json({ success: false, message: 'Too many requests. Please wait before trying again.' }, { status: 429 });
      }

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        select: { id: true, firstName: true, email: true }
      });

      // Security: No user enumeration - always return success even if user not found
      if (user) {
        // Security: Generate cryptographically secure random token
        const rawToken = crypto.randomBytes(32).toString('hex');

        // Security: Hash token before storing in DB
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

        // Security: Set expiration (1 hour)
        const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000);

        await prisma.user.update({
          where: { id: user.id },
          data: {
            passwordResetToken: tokenHash,
            passwordResetTokenExpires: expiresAt
          }
        });

        // Send email with the RAW token (user will click the link with this token)
        await sendPasswordResetEmail(user.email, user.firstName || 'User', rawToken);

        const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
        await logAudit(user.id, 'password_reset_requested', { ip });
      }

      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.'
      });

    } else if (body.token && body.newPassword) {
      // --- Execute Reset flow ---
      const validation = executeResetSchema.safeParse(body);
      if (!validation.success) {
        const message = validation.error.errors[0]?.message ?? 'Invalid request data';
        return NextResponse.json(
          { success: false, message },
          { status: 400 }
        );
      }

      const { token, newPassword, csrfToken } = validation.data;

      try {
        await verifyCsrfToken(csrfToken);
      } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message || 'CSRF verification failed' }, { status: 403 });
      }

      // Security: Validate password strength
      const passwordValidation = await validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return NextResponse.json({
          success: false,
          message: passwordValidation.errors.join('. ')
        }, { status: 400 });
      }

      // Security: Hash the incoming raw token to compare with the hash in DB
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

      const user = await prisma.user.findFirst({
        where: {
          passwordResetToken: tokenHash,
          passwordResetTokenExpires: { gt: new Date() }
        }
      });

      if (!user) {
        return NextResponse.json({
          success: false,
          message: 'Invalid or expired reset token. Please request a new one.'
        }, { status: 400 });
      }

      // Security: Hash the new password
      const hashedPassword = await hashPassword(newPassword);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          passwordResetToken: null, // Security: Single-use token
          passwordResetTokenExpires: null,
          loginAttempts: 0, // Reset login attempts on password change
          lockedUntil: null
        }
      });

      const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
      await logAudit(user.id, 'password_reset_success', { ip });

      return NextResponse.json({ success: true, message: 'Your password has been reset successfully.' });
    }

    return NextResponse.json({ success: false, message: 'Invalid request data' }, { status: 400 });

  } catch (error: any) {
    console.error('Reset password API error:', error);
    return NextResponse.json(
      { success: false, message: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}
