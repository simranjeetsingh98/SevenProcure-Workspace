import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({ status: 'ok', service: 'seven-procure', timestamp: new Date().toISOString() });
}
