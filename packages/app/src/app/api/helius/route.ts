import { NextRequest, NextResponse } from "next/server";
import { useProgram } from "../servicecs/solana"

export async function POST(req: NextRequest) {
  const program = useProgram();

  try {
    const reqBody = await req.json()
    const [{ signature }] = reqBody;
    console.log(signature);
    const txdetails = await program.provider.connection.getParsedTransaction(signature);
    if (txdetails?.meta?.logMessages?.some((log: any) => log.includes("CreatePrediction"))) {
      const marketPda = txdetails.transaction.message.accountKeys[4];
      const market = await program.account.market.fetch(marketPda.pubkey);
      const pda = marketPda.pubkey.toString();
      console.log(market);
      //   await MarketModel.create(pda, {
      //     pda,
      //     creator: market.account.creator.toString(),
      //     name: market.account.name,
      //     description: market.account.description,
      //     expiresAt: market.account.expiresAt.toNumber(),
      //     queryTokenMint: market.account.queryTokenMint.toString(),
      //     query: market.account.query,
      //     target: market.account.target.toNumber(),
      //     yesTokenMint: market.account.yesTokenMint.toString(),
      //     noTokenMint: market.account.noTokenMint.toString(),
      //     curveParamA: market.account.curveParamA.toNumber(),
      //     curveParamB: market.account.curveParamB.toNumber(),
      // });
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to get market" }, { status: 500 })
  }
}
