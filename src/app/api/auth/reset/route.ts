import { NextResponse } from 'next/server';
import { getStudentByResetToken, updateStudentPassword } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();
    if (!token || !password) return NextResponse.json({ error: 'Missing token or password' }, { status: 400 });

    const student = await getStudentByResetToken(token);
    if (!student) return NextResponse.json({ error: 'Invalid token' }, { status: 400 });

    if (!student.reset_expires || new Date(student.reset_expires) < new Date()) {
      return NextResponse.json({ error: 'Token expired' }, { status: 400 });
    }

    const password_hash = await hashPassword(password);
    const ok = await updateStudentPassword(student.id, password_hash);
    if (!ok) return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });

    return NextResponse.json({ success: true, message: 'Password updated' });
  } catch (err: any) {
    console.error('Reset password error:', err);
    return NextResponse.json({ error: err.message || 'Failed to reset password' }, { status: 500 });
  }
}
