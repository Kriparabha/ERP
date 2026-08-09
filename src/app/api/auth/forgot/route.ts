import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getStudentByEmail, setResetTokenByEmail } from '@/lib/db';
import { sendResetPasswordEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) return NextResponse.json({ error: 'Missing email' }, { status: 400 });

    const student = await getStudentByEmail(email);
    if (!student) return NextResponse.json({ error: 'Email not found' }, { status: 404 });

    const token = crypto.randomBytes(20).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    await setResetTokenByEmail(email, token, expires);

    // Send reset email with the token link
    const emailSent = await sendResetPasswordEmail(email, token, student.name);
    
    if (!emailSent) {
      return NextResponse.json(
        { error: 'Email service unavailable. Please try again later.' },
        { status: 503 }
      );
    }

    return NextResponse.json({ success: true, message: 'Reset link sent to your email' });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create reset token' }, { status: 500 });
  }
}
