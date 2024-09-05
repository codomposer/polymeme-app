import { NextRequest, NextResponse } from "next/server";
import { MarketModel } from '@/models/Market';

import { resolveOutcome, useProgram } from "../servicecs/solana"

export async function POST(req: NextRequest) {
  console.log("market_expiration_check")
  const program = useProgram();

  try {
    const markets = await MarketModel.getAll(); // Assuming you have a getAll method in your MarketModel
    console.log(markets);
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds

    for (const market of markets) {
      if (market.expiresAt <= currentTime && !market.outcomeResolved) {
        console.log(`Resolving outcome for market ${market.pda}`);
        try {
          await resolveOutcome(program, market.name); // Call your function to resolve the outcome
          market.outcomeResolved = true;
          await MarketModel.update(market.pda, { outcomeResolved: true });
        } catch (error) {
          console.error(`Error resolving outcome for market ${market.pda}:`, error);
        }
      }
    }

    return NextResponse.json({ message: 'Market expiration checked' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get markets' }, { status: 500 });
  }
}