import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return NextResponse.json({
    message: 'Hello from BYOS Panel! 🚀',
    timestamp: new Date().toISOString(),
    hostname: process.env.HOSTNAME || 'unknown',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    appName: process.env.APP_NAME || 'BYOS Hello World',
  });
}
