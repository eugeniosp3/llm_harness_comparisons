import { NextResponse } from 'next/server';
import { SYSTEM_PROMPT } from '@/lib/system-prompt';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({ prompt: SYSTEM_PROMPT });
}
