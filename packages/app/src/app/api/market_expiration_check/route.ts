import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from '@/models/Market';

import { fetchTokenDataByMintAddressAPI } from "@/apis/dexscreener";
import { resolveOutcome, useProgram } from "../servicecs/solana"

export async function POST(req: NextRequest) {
  console.log("market_expiration_check")
  const program = useProgram();

  try {
    const markets = await MarketModel.getAll(); // Assuming you have a getAll method in your MarketModel
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds

    for (const market of markets) {
      if (market.expiresAt <= currentTime && !market.outcomeResolved) {
        console.log(`Resolving outcome for market ${market.pda}`);
        let yesOrNo = true
        const { pairs } = await fetchTokenDataByMintAddressAPI(market.queryTokenMint);
        if (market.query === 0) {
          pairs[0].fdv * 1e9 > market.target ? yesOrNo = true : yesOrNo = false;
        } else if (market.query === 2) {
          pairs[0].priceNative * 1e9 > market.target ? yesOrNo = true : yesOrNo = false;
        }

        try {
          await resolveOutcome(program, market.name, yesOrNo); // Call your function to resolve the outcome
          market.outcomeResolved = true;
          await MarketModel.update(market.pda, { outcomeResolved: true });
        } catch (error) {
          console.error(`Error resolving outcome for market ${market.pda}:`, error);
        }
      }
    }

    return NextResponse.json({ message: 'Market expiration checked' });
  } catch (error) {
    console.log("error", error)
    return NextResponse.json({ error: 'Failed to get markets' }, { status: 500 });
  }
}