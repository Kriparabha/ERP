import { NextResponse } from 'next/server';
import { getGradeSheets, getGradeSheetByStudentId, saveGradeSheetRecord, deleteGradeSheetRecord } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');

    if (studentId) {
      const record = await getGradeSheetByStudentId(studentId);
      if (!record) {
        return NextResponse.json({ success: false, error: 'Grade sheet not found for specified student ID' }, { status: 404 });
      }
      return NextResponse.json({ success: true, gradeSheet: record });
    }

    const sheets = await getGradeSheets();
    return NextResponse.json({ success: true, gradeSheets: sheets });
  } catch (err: any) {
    console.error('GET /api/grade-sheets error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || !body.student_id || !body.semesters) {
      return NextResponse.json({ success: false, error: 'Missing required grade sheet data' }, { status: 400 });
    }

    const saved = await saveGradeSheetRecord(body);
    return NextResponse.json({ success: true, gradeSheet: saved });
  } catch (err: any) {
    console.error('POST /api/grade-sheets error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to save grade sheet record' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');
    if (!studentId) {
      return NextResponse.json({ success: false, error: 'Missing student_id parameter' }, { status: 400 });
    }

    const deleted = await deleteGradeSheetRecord(studentId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Record not found or already deleted' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Student grade sheet record deleted successfully' });
  } catch (err: any) {
    console.error('DELETE /api/grade-sheets error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Failed to delete record' }, { status: 500 });
  }
}
