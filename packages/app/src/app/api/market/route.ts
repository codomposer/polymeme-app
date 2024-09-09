import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from '@/models/Market';

export async function GET(req: NextRequest) {
  console.log("market-service")
  try {
    const { searchParams } = new URL(req.url);
    const pda = searchParams.get('pda');
    const pageParam = searchParams.get('pageParam');
    const limit = searchParams.get('limit');
    console.log("pda", pda)
    if (!pda || !pageParam) {
      return NextResponse.json({})
    }

    if (pda) {
      const market = await MarketModel.get(pda);
      return NextResponse.json({ market });
    } else {
      const market = await MarketModel.get(pda);
      return NextResponse.json({ market });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get markets' }, { status: 500 });
  }
}