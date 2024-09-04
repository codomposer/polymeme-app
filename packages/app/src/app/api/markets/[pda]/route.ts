import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from "@/models/Market";

export async function GET(
  req: NextRequest,
  { params }: { params: { pda: string } }
) {
  try {
    const { pda } = params;
    const market = await MarketModel.get(pda);
    if (market) {
      NextResponse.json({ market });
    } else {
      NextResponse.json({ error: 'Market not found' }, { status: 404 });
    }
  } catch (err) {
    return NextResponse.json({ error: 'Failed to get market by pda' }, { status: 500 });
  }
}
