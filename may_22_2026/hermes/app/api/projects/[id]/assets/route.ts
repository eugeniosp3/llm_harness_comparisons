import { NextResponse } from 'next/server';
import { all, insert, clampText, run, parseId } from '@/lib/db';
export async function GET(_: Request, ctx: { params: Promise<{id:string}> }) { const { id: rawId } = await ctx.params; const id = parseId(rawId); if (!id) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 }); return NextResponse.json(all(`SELECT * FROM assets WHERE project_id=${id} ORDER BY updated_at DESC;`)); }
export async function POST(req: Request, ctx: { params: Promise<{id:string}> }) {
  const { id: rawId } = await ctx.params; const id = parseId(rawId); if (!id) return NextResponse.json({ error: 'Invalid project id' }, { status: 400 }); const b = await req.json();
  const title=clampText(b.title,100), description=clampText(b.description,500), initial_prompt=clampText(b.initial_prompt,1200), image_url=String(b.image_url || '/resources/source_image.jpeg');
  if (!title || !initial_prompt) return NextResponse.json({ error:'Title and prompt are required' }, { status:400 });
  const row=insert('assets',{ project_id:id, title, description, image_url, video_url:'/resources/videomp_.mp4', initial_prompt, status:'processing', prompt_locked:1 });
  insert('comments',{ asset_id:row.id, body:initial_prompt, version:1, is_initial:1 });
  setTimeout(()=>{},1); run(`UPDATE assets SET status='ready', updated_at=CURRENT_TIMESTAMP WHERE id=${row.id};`);
  return NextResponse.json({ ok:true, id:row.id });
}
