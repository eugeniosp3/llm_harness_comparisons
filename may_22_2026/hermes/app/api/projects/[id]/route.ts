import { NextResponse } from 'next/server';
import { run, quote, clampText, parseId } from '@/lib/db';
export async function PATCH(req: Request, ctx: { params: Promise<{id:string}> }) {
  const { id: rawId } = await ctx.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  const b = await req.json();
  run(`UPDATE projects SET title=${quote(clampText(b.title,100))}, category=${quote(clampText(b.category,30))}, description=${quote(clampText(b.description,500))}, icon=${quote(clampText(b.icon,4)||'🎬')}, updated_at=CURRENT_TIMESTAMP WHERE id=${id};`);
  return NextResponse.json({ ok:true });
}
export async function DELETE(_: Request, ctx: { params: Promise<{id:string}> }) { const { id: rawId } = await ctx.params; const id = parseId(rawId); if (!id) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 }); run(`DELETE FROM projects WHERE id=${id};`); return NextResponse.json({ ok:true }); }
