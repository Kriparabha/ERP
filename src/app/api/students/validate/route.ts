import { NextResponse } from 'next/server';
import { getStudentById, getStudentByEmail } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { rows } = await request.json();
    if (!Array.isArray(rows)) {
      return NextResponse.json({ error: 'Invalid data format, expected rows array' }, { status: 400 });
    }

    const errors: Array<{ rowIndex: number; field: string; message: string }> = [];
    const seenIds = new Set<string>();
    const seenEmails = new Set<string>();

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowIndex = i + 1;

      const enrollmentNumber = row.enrollment_number?.toString().trim();
      const email = row.email?.toString().trim();

      // Check duplicates within the file
      if (enrollmentNumber) {
        if (seenIds.has(enrollmentNumber)) {
          errors.push({ rowIndex, field: 'enrollment_number', message: `Duplicate enrollment number "${enrollmentNumber}" in file (this record will be skipped).` });
        } else {
          seenIds.add(enrollmentNumber);
          // Check DB duplicate
          const exists = await getStudentById(enrollmentNumber);
          if (exists) {
            errors.push({ rowIndex, field: 'enrollment_number', message: `Enrollment number "${enrollmentNumber}" already registered in DB (will be skipped).` });
          }
        }
      }

      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          // Warning only
          errors.push({ rowIndex, field: 'email', message: `Email "${email}" has an invalid format. It will be auto-generated.` });
        } else if (seenEmails.has(email.toLowerCase())) {
          errors.push({ rowIndex, field: 'email', message: `Duplicate email "${email}" in file (will be skipped).` });
        } else {
          seenEmails.add(email.toLowerCase());
          const exists = await getStudentByEmail(email);
          if (exists) {
            errors.push({ rowIndex, field: 'email', message: `Email "${email}" already registered in DB (will be skipped).` });
          }
        }
      }
    }

    // Always set valid to true to allow upload, even with warnings.
    // The import route will skip duplicates and auto-fill missing values.
    return NextResponse.json({
      success: true,
      valid: true,
      errors
    });
  } catch (err: any) {
    console.error('Validation API error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error during validation' }, { status: 500 });
  }
}
