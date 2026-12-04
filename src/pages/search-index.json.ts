import { registry } from '../lib/article-registry';
import { withBase } from '../lib/paths';
export async function GET() {
  const { entries } = await registry();
  return Response.json(entries.map((e) => ({ ...e, url: withBase(e.url) })));
}
