import nodemailer from 'nodemailer';

// Email configuration - supports test mode and real SMTP
let transporter: any = null;
let testAccount: any = null;

async function initTransporter() {
  if (transporter) return transporter;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPass = process.env.SMTP_PASS;
  const isPlaceholderPass = !smtpPass || smtpPass === 'PASTE_YOUR_16_CHAR_APP_PASSWORD_HERE';

  // Real SMTP configuration
  if (smtpHost && !isPlaceholderPass) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: smtpPass,
      },
    });
    console.log('📧 Email configured with real SMTP.');
    return transporter;
  }

  if (smtpHost && isPlaceholderPass) {
    console.warn('⚠️ SMTP_HOST is set but SMTP_PASS is missing or is the default placeholder ("PASTE_YOUR_16_CHAR_APP_PASSWORD_HERE").');
    console.warn('⚠️ Please set SMTP_PASS in your .env file with a valid 16-character App Password to send real emails to your mail app.');
    console.warn('⚠️ Falling back to test mode (Ethereal Email/JSON transport)...');
  }

  // Test mode - use Ethereal Email (actually sends test emails!)
  try {
    if (!testAccount) {
      testAccount = await nodemailer.createTestAccount();
      console.log('🧪 Created Ethereal test account');
      console.log(`   Email: ${testAccount.user}`);
      console.log(`   Pass: ${testAccount.pass}`);
    }
    
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('📧 Email configured in TEST MODE (Ethereal - emails will be sent!)');
    return transporter;
  } catch (err) {
    console.error('❌ Failed to create test account:', err);
    // Fallback to JSON transport
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    return transporter;
  }
}

export async function sendResetPasswordEmail(email: string, resetToken: string, studentName: string): Promise<boolean> {
  try {
    const transporter = await initTransporter();
    const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

    // Always log the link locally in development for easy debugging
    console.log(`🔑 [DEBUG] Generated reset link for ${email}: ${resetLink}`);

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@edumanage.local',
      to: email,
      subject: 'Password Reset Request - EduManage',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>Hi ${studentName},</p>
          <p>We received a request to reset your password. Click the link below to set a new password:</p>
          <p><a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
          <p>Or copy this link: <a href="${resetLink}">${resetLink}</a></p>
          <p style="color: #666; font-size: 12px;">This link expires in 1 hour.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
          <p style="color: #666; font-size: 12px;">If you didn't request this, please ignore this email or contact support.</p>
        </div>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    
    // Log email details
    console.log(`✉️ Password reset email sent to ${email}`);
    console.log(`🔗 Reset link: ${resetLink}`);
    
    // In Ethereal test mode, show preview URL
    if (result?.response?.includes('Ethereal')) {
      const previewUrl = nodemailer.getTestMessageUrl(result);
      console.log(`📧 Preview email: ${previewUrl}`);
    }
    
    return true;
  } catch (err) {
    console.error('❌ Failed to send password reset email:', err);
    return false;
  }
}
