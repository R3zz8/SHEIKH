import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withPermission } from '@/lib/auth/withRole';
import { getUserFromRequest } from '@/lib/auth/utils';
import { AuditLogger } from '@/lib/audit';

export const GET = withPermission('kyc:read')(async (req: NextRequest, { params }: any) => {
  try {
    const id = params.id;
    const kyc = await prisma.kYCSubmission.findUnique({
      where: { id },
      include: {
          user: { select: { email: true, username: true, profilePicture: true, createdAt: true } },
          auditLogs: { orderBy: { createdAt: 'desc' } }
      }
    });

    if (!kyc) return NextResponse.json({ success: false, error: 'Entity not found' }, { status: 404 });

    return NextResponse.json({ success: true, kyc });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Retrieval failed' }, { status: 500 });
  }
});

export const POST = withPermission('kyc:write')(async (req: NextRequest, { params }: any) => {
  try {
    const id = params.id;
    const { status, notes, reason } = await req.json();
    const admin = await getUserFromRequest(req);

    const currentKyc = await prisma.kYCSubmission.findUnique({ where: { id } });
    if (!currentKyc) return NextResponse.json({ success: false, error: 'Entity not found' }, { status: 404 });

    const updatedKyc = await prisma.kYCSubmission.update({
      where: { id },
      data: {
        status,
        reviewerId: admin!.id,
        reviewerNotes: notes,
        rejectionReason: reason,
        reviewedAt: new Date()
      }
    });

    await prisma.kYCAuditLog.create({
      data: {
        kycSubmissionId: id,
        adminId: admin!.id,
        action: 'STATUS_CHANGE',
        previousStatus: currentKyc.status,
        newStatus: status,
        notes: notes || reason
      }
    });

    await AuditLogger.log({
      userId: admin!.id,
      action: 'KYC_REVIEW',
      targetId: id,
      targetType: 'KYC_SUBMISSION',
      previousValue: currentKyc.status,
      newValue: status,
      reason: reason || notes,
      ip: req.headers.get('x-forwarded-for') || 'unknown',
      userAgent: req.headers.get('user-agent') || 'unknown'
    });

    return NextResponse.json({ success: true, kyc: updatedKyc });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Transition failed' }, { status: 500 });
  }
});
