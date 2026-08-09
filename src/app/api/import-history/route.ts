import { NextResponse } from 'next/server';
import { getImportHistory } from '@/lib/db';

export async function GET() {
  try {
    const list = await getImportHistory();
    return NextResponse.json({ success: true, history: list });
  } catch (err: any) {
    console.error('Import History GET API error:', err);
    return NextResponse.json({ error: 'Failed to fetch import history' }, { status: 500 });
  }
}
