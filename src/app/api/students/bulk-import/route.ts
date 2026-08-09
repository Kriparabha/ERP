import { NextResponse } from 'next/server';
import { createStudent, createImportRecord, getStudentById, getStudentByEmail } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { rows, filename } = await request.json();
    if (!Array.isArray(rows)) {
      return NextResponse.json({ error: 'Invalid data format, expected rows array' }, { status: 400 });
    }

    let importedCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];
    
    // Track seen values in this batch to prevent self-duplicates
    const seenIds = new Set<string>();
    const seenEmails = new Set<string>();

    for (const row of rows) {
      try {
        let id = row.enrollment_number?.toString().trim();
        let name = row.full_name?.toString().trim();
        let email = row.email?.toString().trim();
        let contact_number = (row.phone || row.phone_number || row.phone_number_1 || '').toString().trim();
        const address = row.address?.toString().trim() || row.permanent_address?.toString().trim() || 'Not Provided';
        const program = row.program_code?.toString().trim() || row.program_id?.toString().trim() || 'General';
        const photo_url = row.photo?.toString().trim() || null;

        // Auto-generate ID if missing
        if (!id) {
          id = 'STU' + Math.floor(100000 + Math.random() * 900000);
        }

        // Auto-fill Name if missing
        if (!name) {
          name = 'Imported Student';
        }

        // Auto-fill Email if missing/invalid
        if (!email || !email.includes('@')) {
          email = `student_${id.toLowerCase()}@school.edu`;
        }

        // Auto-fill Phone if missing
        if (!contact_number) {
          contact_number = '0000000000';
        }

        // Uniqueness check: Skip if already exists in DB or seen in this batch
        if (seenIds.has(id)) {
          skippedCount++;
          continue;
        }
        const existingById = await getStudentById(id);
        if (existingById) {
          seenIds.add(id);
          skippedCount++;
          continue;
        }

        const emailKey = email.toLowerCase();
        if (seenEmails.has(emailKey)) {
          skippedCount++;
          continue;
        }
        const existingByEmail = await getStudentByEmail(email);
        if (existingByEmail) {
          seenEmails.add(emailKey);
          skippedCount++;
          continue;
        }

        // Register to avoid self-duplicates
        seenIds.add(id);
        seenEmails.add(emailKey);

        const plainPassword = contact_number + '@Lol';
        const passwordHash = await hashPassword(plainPassword);

        await createStudent({
          id,
          name,
          email,
          contact_number,
          address,
          program,
          photo_url,
          password_hash: passwordHash,
          extra_data: row
        });
        importedCount++;
      } catch (err: any) {
        console.error('Error importing row:', err);
        errors.push(err.message || 'Error importing row');
      }
    }

    // Create import record
    const importId = 'IMP' + Date.now();
    await createImportRecord({
      id: importId,
      filename: filename || 'bulk_import.csv',
      imported_at: new Date().toISOString(),
      record_count: importedCount,
      status: errors.length === 0 ? 'Success' : `Completed with ${errors.length} errors`
    });

    return NextResponse.json({
      success: true,
      importedCount,
      skippedCount,
      failedCount: errors.length,
      errors
    });
  } catch (err: any) {
    console.error('Bulk Import API error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error during bulk import' }, { status: 500 });
  }
}
