import { NextRequest, NextResponse } from 'next/server';
import { getImages } from '@/lib/actions';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const projectId = Number(resolvedParams.id);
    
    if (isNaN(projectId)) {
      return NextResponse.json({ error: 'Invalid project ID' }, { status: 400 });
    }

    const images = await getImages(projectId);
    return NextResponse.json(images);
  } catch {
    return NextResponse.json({ error: 'Database read failed' }, { status: 500 });
  }
}
