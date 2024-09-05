import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from '@/models/Market';

export async function GET(req: NextRequest) {
  console.log("market-service")
  try {
    const { searchParams } = new URL(req.url);
    const pda = searchParams.get('pda');
    console.log("pda", pda)
    if (!pda) {
      return NextResponse.json({})
    }

    const market = await MarketModel.get(pda);
    return NextResponse.json({ market });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get markets' }, { status: 500 });
  }
}