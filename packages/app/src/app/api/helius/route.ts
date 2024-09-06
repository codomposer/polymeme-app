import { NextRequest, NextResponse } from "next/server";
import { Program } from "@coral-xyz/anchor";
import { Polymeme } from '@/idl/polymeme';
import { MarketModel } from "@/models/Market";
import { useProgram } from "../servicecs/solana";

export async function POST(req: NextRequest) {
  const program = useProgram();
  console.log("helous post api");

  try {
    const reqBody = await req.json();
    const [{ signature }] = reqBody;
    console.log("signature", signature);
    await waitForTransactionConfirmation(program, signature);
    const txdetails = await program.provider.connection.getParsedTransaction(
      signature
    );
    console.log("tx", txdetails);
    if (
      txdetails?.meta?.logMessages?.some((log: any) =>
        log.includes("CreatePrediction")
      )
    ) {
      // const marketPda = txdetails.transaction.message.accountKeys[3];
      const ix: any = txdetails.transaction.message.instructions[0];
      console.log("create prediction 1", ix.accounts[3].toString());
      // console.log(ix.accounts[3].toString());
      const marketPda = ix.accounts[3];
      const market = await program.account.market.fetch(marketPda);
      // console.log("create prediction 2");
      const pda = marketPda.toString();
      console.log("market", market);
      await MarketModel.create(pda, {
        pda,
        creator: market.creator.toString(),
        name: market.name,
        description: market.description,
        createdAt: Math.floor(new Date().getTime() / 1000),
        expiresAt: market.expiresAt.toNumber(),
        queryTokenMint: market.queryTokenMint.toString(),
        query: market.query,
        target: market.target.toNumber(),
        yesTokenMint: market.yesTokenMint.toString(),
        noTokenMint: market.noTokenMint.toString(),
        outcomeResolved: false,
        curveParamA: market.curveParamA.toNumber(),
        curveParamB: market.curveParamB.toNumber(),
      });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.log("error", error);
    return NextResponse.json(
      { message: "Failed to get market" },
      { status: 500 }
    );
  }
}


const POLLING_INTERVAL = 5000; // 5 seconds
const TIMEOUT = 60000; // 1 minute

async function waitForTransactionConfirmation(program: Program<Polymeme>, signature: string, timeout: number = TIMEOUT, pollingInterval: number = POLLING_INTERVAL) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const transaction = await program.provider.connection.getTransaction(signature, {
      commitment: "confirmed",
    });

    if (transaction) {
      console.log("Transaction confirmed:", transaction);
      return transaction;
    }

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error("Transaction was not confirmed within the timeout period.");
}