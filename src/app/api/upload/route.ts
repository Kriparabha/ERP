import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate size (e.g. limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds 5MB limit' }, { status: 400 });
    }

    // Validate mime-type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure public/uploads directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate unique name
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    // Extract file extension, default to .jpg if none found
    let extension = path.extname(file.name);
    if (!extension) {
      if (file.type === 'image/png') extension = '.png';
      else if (file.type === 'image/webp') extension = '.webp';
      else if (file.type === 'image/gif') extension = '.gif';
      else extension = '.jpg';
    }
    const filename = `photo-${uniqueSuffix}${extension}`;
    const filePath = path.join(uploadDir, filename);

    // Save image to directory
    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/${filename}`;
    return NextResponse.json({ success: true, url: fileUrl });
  } catch (err: any) {
    console.error('File upload API error:', err);
    return NextResponse.json({ error: 'Failed to process file upload' }, { status: 500 });
  }
}
