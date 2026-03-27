import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const EXPECTED_VARS = ['DATABASE_URL', 'APP_NAME', 'API_SECRET_KEY', 'NODE_ENV'];

export async function GET(_req: NextRequest) {
  const vars = EXPECTED_VARS.map((key) => {
    const val = process.env[key];
    return {
      key,
      present: !!val,
      // Mask sensitive values
      value: key.includes('SECRET') || key.includes('URL')
        ? val ? '***set***' : null
        : val || null,
    };
  });

  return NextResponse.json({
    vars,
    allPresent: vars.every((v) => v.present),
  });
}
