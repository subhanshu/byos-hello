import { NextRequest, NextResponse } from 'next/server';
import { testConnection, getVisitCount, recordVisit } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: 'DATABASE_URL not set', visits: 0 });
  }

  const [conn, visitCount] = await Promise.all([
    testConnection(),
    getVisitCount().catch(() => -1),
  ]);

  return NextResponse.json({
    ok: conn.ok,
    latencyMs: conn.latencyMs,
    error: conn.error,
    visits: visitCount,
    databaseUrl: process.env.DATABASE_URL
      ? process.env.DATABASE_URL.replace(/:\/\/(.+?):.+?@/, '://$1:***@')
      : null,
  });
}

export async function POST(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: false, error: 'DATABASE_URL not set' }, { status: 503 });
  }
  const userAgent = req.headers.get('user-agent') || 'unknown';
  try {
    await recordVisit(userAgent);
    const visits = await getVisitCount();
    return NextResponse.json({ ok: true, visits });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
