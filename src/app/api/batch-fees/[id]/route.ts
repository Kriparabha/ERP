import { NextResponse } from 'next/server';
import { deleteBatchFee } from '@/lib/db';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing configuration ID' }, { status: 400 });
    }

    const success = await deleteBatchFee(id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Batch fee config not found or delete failed' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('DELETE /api/batch-fees/[id] error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
