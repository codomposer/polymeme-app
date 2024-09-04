import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from '@/models/Market';

export async function GET(req: NextRequest) {
  console.log("markets-service")
  try {
    const markets = await MarketModel.getAll();
    return NextResponse.json({ markets });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get markets' }, { status: 500 });
  }
}