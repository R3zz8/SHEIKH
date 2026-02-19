import { prisma } from '@/lib/prisma';
import { verifyCsrfToken } from '@/lib/auth/csrf';
import { hashPassword } from '@/lib/auth/password';
import crypto from 'crypto';

export async function resetPassword(token: string, newPassword: string, csrfToken: string) {
  await verifyCsrfToken(csrfToken);

  // Security: Hash the incoming raw token to compare with the hash in DB
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // Find user by reset token and check expiry
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: tokenHash,
      passwordResetTokenExpires: { gt: new Date() },
    },
  });
  if (!user) throw new Error('Invalid or expired reset token');

  // Security: Hash new password with standardized configuration
  const hashedPassword = await hashPassword(newPassword);

  // Update password and clear token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetTokenExpires: null,
    },
  });
  // Optionally revoke all sessions for the user
  // await revokeAllSessionsForUser(user.id);
}
