import { NextResponse } from 'next/server';
import { getBatchFees, createBatchFee, getDbStatus } from '@/lib/db';

export async function GET() {
  try {
    const fees = await getBatchFees();
    return NextResponse.json({ success: true, fees });
  } catch (err: any) {
    console.error('GET /api/batch-fees error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { course_id, batch_id, term, fee_name, amount, due_date } = await request.json();

    if (!course_id || !batch_id || !term || !fee_name || typeof amount !== 'number' || !due_date) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const id = `fee-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newFee = {
      id,
      course_id,
      batch_id,
      term,
      fee_name,
      amount,
      due_date,
      status: 'active'
    };

    const saved = await createBatchFee(newFee);
    return NextResponse.json({ success: true, fee: saved });
  } catch (err: any) {
    console.error('POST /api/batch-fees error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
