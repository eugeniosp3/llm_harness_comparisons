import { NextResponse } from 'next/server';
import { all, insert, clampText, run, parseId } from '@/lib/db';
export async function GET(_: Request, ctx: { params: Promise<{id:string}> }) { const { id: rawId } = await ctx.params; const id = parseId(rawId); if (!id) return NextResponse.json({ error: 'Invalid asset id' }, { status: 400 }); return NextResponse.json(all(`SELECT * FROM comments WHERE asset_id=${id} ORDER BY version ASC;`)); }
export async function POST(req: Request, ctx: { params: Promise<{id:string}> }) {
  const { id: rawId } = await ctx.params; const id = parseId(rawId); if (!id) return NextResponse.json({ error: 'Invalid asset id' }, { status: 400 }); const b=await req.json(); const body=clampText(b.body,1200);
  if (!body) return NextResponse.json({error:'Comment required'}, {status:400});
  const current=all<{v:number}>(`SELECT COALESCE(MAX(version),0)+1 as v FROM comments WHERE asset_id=${id};`)[0]?.v || 1;
  const row=insert('comments',{ asset_id:id, body, version:current, is_initial:0 });
  run(`UPDATE assets SET status='ready', video_url='/resources/videomp_.mp4', updated_at=CURRENT_TIMESTAMP WHERE id=${id};`);
  return NextResponse.json({ok:true,id:row.id,version:current});
}
