import { NextResponse, NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/auth';
import { getDocuments, createDocument, deleteDocument, getDocumentById } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export const revalidate = 0; // Disable caching for document API fetches

// GET: Retrieve documents list (Admins see specific studentId's files + global, students see their own files + global)
export async function GET(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const session = await verifySessionToken(sessionCookie);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const studentId = searchParams.get('studentId');

    // Security check: if student, override query param with their own userId
    const resolvedStudentId = session.role === 'admin' ? (studentId || undefined) : session.userId;

    const documents = await getDocuments(resolvedStudentId);
    return NextResponse.json({ success: true, documents });
  } catch (err: any) {
    console.error('GET documents API error:', err);
    return NextResponse.json({ error: 'Failed to retrieve documents' }, { status: 500 });
  }
}

// POST: Upload document (Students and Admins)
export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const session = await verifySessionToken(sessionCookie);
    if (!session) {
      return NextResponse.json({ error: 'Forbidden: Access denied' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;
    const targetStudentId = formData.get('studentId') as string | null; // student ID or 'global'

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Allowed file types: PDF, JPG, JPEG, PNG, WEBP
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const lowerName = file.name.toLowerCase();
    const isAllowedExt = lowerName.endsWith('.pdf') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png') || lowerName.endsWith('.webp');

    if (!allowedTypes.includes(file.type) && !isAllowedExt) {
      return NextResponse.json({ error: 'Invalid file format. Only PDF, JPG, JPEG, PNG, and WEBP files are allowed.' }, { status: 400 });
    }

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds 5MB limit.' }, { status: 400 });
    }

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Document title is required' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'documents');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Extract file extension
    const ext = path.extname(file.name) || (file.type.includes('pdf') ? '.pdf' : '.jpg');
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const filename = `doc-${uniqueSuffix}${ext}`;
    const filePath = path.join(uploadDir, filename);

    // Save file to filesystem
    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/documents/${filename}`;

    const resolvedStudentId = session.role === 'admin'
      ? (targetStudentId && targetStudentId !== 'global' ? targetStudentId : null)
      : session.userId;

    const docInfo = {
      id: `doc-${uniqueSuffix}`,
      title: title.trim(),
      filename: file.name,
      file_url: fileUrl,
      uploaded_by: session.name || (session.role === 'student' ? 'Student' : 'System Admin'),
      uploaded_at: new Date().toISOString(),
      file_size: file.size,
      student_id: resolvedStudentId
    };

    const savedDoc = await createDocument(docInfo);

    return NextResponse.json({ success: true, document: savedDoc });
  } catch (err: any) {
    console.error('POST document API error:', err);
    return NextResponse.json({ error: 'Failed to upload document' }, { status: 500 });
  }
}


// DELETE: Delete document (restricted to Admin/System)
export async function DELETE(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get('session')?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const session = await verifySessionToken(sessionCookie);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Access denied' }, { status: 403 });
    }

    const { searchParams } = request.nextUrl;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Retrieve document details to locate the file path on disk
    const document = await getDocumentById(id);
    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Delete the file from the filesystem if it exists
    const relativePath = document.file_url.replace(/^\//, ''); // strip leading slash
    const filePath = path.join(process.cwd(), 'public', relativePath);

    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (fsErr) {
      console.warn(`File deletion failed from disk at ${filePath}:`, fsErr);
    }

    // Delete database metadata record
    const deleted = await deleteDocument(id);

    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    console.error('DELETE document API error:', err);
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}
