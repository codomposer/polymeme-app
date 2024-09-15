import { NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { Program } from "@coral-xyz/anchor";
import { createHash } from "crypto";
import { PolymemeIdlType } from "@/idl";
import { useProgram } from "../servicecs/solana";
import { MarketModel } from "@/models/Market";
import { ActivityModel } from "@/models/Activity";
import { HolderModel } from "@/models/Holder";
import { ProfileModel } from "@/models/Profile";

export async function POST(req: NextRequest) {
  const program = useProgram();
  console.log("helous post api");

  try {
    const reqBody = await req.json();
    const [{ signature }] = reqBody;
    console.log("signature", signature);
    const txdetails = await waitForTransactionConfirmation(program, signature);
    // const txdetails = await program.provider.connection.getTransaction(
    //   signature
    // );
    console.log("tx", txdetails.transaction.message.instructions[0].accounts);
    let index = txdetails.transaction.message.instructions[0].accounts[3];
    if (
      txdetails?.meta?.logMessages?.some((log: any) =>
        log.includes("CreatePrediction")
      )
    ) {
      const marketPda = txdetails.transaction.message.accountKeys[index];
      console.log("marketPda", marketPda);
      const market = await waitForFetchingMarketPda(program, marketPda);
      // const market = await program.account.market.fetch(marketPda);
      const pda = marketPda.toString();
      const creator = market.creator.toString();
      console.log("market", market);

      await MarketModel.create(pda, {
        pda,
        creator,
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
        pot: market.solLiquidityPool.toNumber(),
        holders: 0,
        activities: 0,
      });

      const profile = await ProfileModel.get(creator);
      if (!profile) {
        await ProfileModel.create(creator, {
          address: creator,
          createdAt: Math.floor(new Date().getTime() / 1000),
          image: "",
          name: "",
          pointsTotal: 30,
          pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
        });
      } else {
        await ProfileModel.update(creator, {
          pointsTotal: profile.pointsTotal + 50,
          pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
        });
      }
    }

    if (txdetails?.meta?.logMessages?.some((log: any) => log.includes("Buy"))) {
      // Fetch buy log information
      const logs = txdetails.meta.logMessages;

      let buyer = "";
      let marketPda = "";
      let tokenMint = "";
      let amountSOL = 0;
      let tokensMinted = 0;

      logs.forEach((log) => {
        if (log.includes("Buyer:")) {
          buyer = log.split("Buyer: ")[1];
        }
        if (log.includes("Market:")) {
          marketPda = log.split("Market: ")[1];
        }
        if (log.includes("Token Mint:")) {
          tokenMint = log.split("Token Mint: ")[1];
        }
        if (log.includes("Amount SOL:")) {
          amountSOL = parseInt(log.split("Amount SOL: ")[1], 10);
        }
        if (log.includes("Tokens Minted:")) {
          tokensMinted = parseInt(log.split("Tokens Minted: ")[1], 10);
        }
      });

      console.log("buy", {
        buyer,
        marketPda,
        tokenMint,
        amountSOL,
        tokensMinted,
      });

      const userId = buyer.toString();

      // Update Activity Model
      await ActivityModel.create(signature, {
        type: "buy",
        userId,
        marketId: marketPda.toString(),
        queryTokenMint: tokenMint.toString(),
        solAmount: amountSOL,
        amount: tokensMinted,
        timestamp: Math.floor(new Date().getTime() / 1000),
      });

      // Update pointModel
      const profile = await ProfileModel.get(userId);
      const betSol = amountSOL / 1e9;
      let addAmount = 0; // point calculation

      if (betSol >= 0.1) {
        addAmount = 5;
        if (betSol >= 0.5) {
          addAmount = 10;
          if (betSol >= 1) {
            addAmount = 30;
            if (betSol >= 3) {
              addAmount = 50;
            }
          }
        }
      }

      if (!profile) {
        await ProfileModel.create(userId, {
          address: userId,
          createdAt: Math.floor(new Date().getTime() / 1000),
          image: "",
          name: "",
          pointsTotal: addAmount,
          pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
        });
      } else {
        await ProfileModel.update(userId, {
          pointsTotal: profile.pointsTotal + addAmount,
          pointUpdatedAt: Math.floor(new Date().getTime() / 1000),
        });
      }

      // Update holder model

      const holderId = generateUniqueId(userId, marketPda.toString());

      const holder = await HolderModel.get(holderId);
      if (!holder) {
        await HolderModel.create(holderId, {
          marketId: marketPda.toString(),
          userId: buyer.toString(),
          amount: tokensMinted,
          timestamp: Math.floor(new Date().getTime() / 1000),
        });
      } else {
        await HolderModel.update(holderId, {
          amount: holder.amount + tokensMinted,
        });
      }

      // Fetch market info to update sol_liquidity_pool
      const market = await waitForFetchingMarketPda(
        program,
        new PublicKey(marketPda)
      );
      console.log("market", market);

      // Update Market Model
      const currentMarket = await MarketModel.get(marketPda.toString());
      await MarketModel.update(marketPda.toString(), {
        pot: market.solLiquidityPool.toNumber(),
        holders:
          !!currentMarket && !holder ? (currentMarket.holders || 0) + 1 : 0,
        activities: !!currentMarket ? (currentMarket.activities || 0) + 1 : 0,
      });
    }

    if (
      txdetails?.meta?.logMessages?.some((log: any) => log.includes("Sell"))
    ) {
      // Fetch buy log information
      const logs = txdetails.meta.logMessages;

      let seller = "";
      let marketPda = "";
      let tokenMint = "";
      let amountToken = 0;
      let amountSOL = 0;

      logs.forEach((log) => {
        if (log.includes("Seller:")) {
          seller = log.split("Seller: ")[1];
        }
        if (log.includes("Market:")) {
          marketPda = log.split("Market: ")[1];
        }
        if (log.includes("Token Mint:")) {
          tokenMint = log.split("Token Mint: ")[1];
        }
        if (log.includes("Amount Token:")) {
          amountToken = parseInt(log.split("Amount Token: ")[1], 10);
        }
        if (log.includes("SOL Returned:")) {
          amountSOL = parseInt(log.split("SOL Returned: ")[1], 10);
        }
      });

      console.log("Sell", {
        seller,
        marketPda,
        tokenMint,
        amountToken,
        amountSOL,
      });

      // Update Activity Model
      await ActivityModel.create(signature, {
        type: "sell",
        userId: seller.toString(),
        marketId: marketPda.toString(),
        queryTokenMint: tokenMint.toString(),
        solAmount: amountSOL,
        amount: amountToken,
        timestamp: Math.floor(new Date().getTime() / 1000),
      });

      // Update holder model
      const userId = seller.toString();

      const holderId = generateUniqueId(userId, marketPda.toString());

      const holder = await HolderModel.get(holderId);
      let removeHolderFlag = false;
      if (!!holder) {
        if (holder.amount - amountToken <= 0) {
          await HolderModel.delete(holderId);
          removeHolderFlag = true;
        } else {
          await HolderModel.update(holderId, {
            amount: holder.amount - amountToken,
          });
        }
      }

      // Fetch market info to update sol_liquidity_pool
      const market = await waitForFetchingMarketPda(
        program,
        new PublicKey(marketPda)
      );
      console.log("market", market);

      // Update Market Model
      const currentMarket = await MarketModel.get(marketPda.toString());
      await MarketModel.update(marketPda.toString(), {
        pot: market.solLiquidityPool.toNumber(),
        holders:
          !!currentMarket && !!removeHolderFlag
            ? (currentMarket.holders || 0) - 1
            : 0,
        activities: !!currentMarket ? (currentMarket.activities || 0) + 1 : 0,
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

async function waitForTransactionConfirmation(
  program: Program<PolymemeIdlType>,
  signature: string,
  timeout: number = TIMEOUT,
  pollingInterval: number = POLLING_INTERVAL
) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      const transaction = await program.provider.connection.getTransaction(
        signature,
        {
          commitment: "confirmed",
        }
      );

      if (transaction) {
        return transaction;
      }
    } catch (error) {}

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error("Transaction was not confirmed within the timeout period.");
}

async function waitForFetchingMarketPda(
  program: Program<PolymemeIdlType>,
  marketPda: PublicKey,
  timeout: number = TIMEOUT,
  pollingInterval: number = POLLING_INTERVAL
) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      const market = await program.account.market.fetch(marketPda);

      if (market) {
        return market;
      }
    } catch (error) {}

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error(
    "Fetching marketPda is not complemented within the timeout period."
  );
}

const generateUniqueId = (userId: string, marketId: string): string => {
  const data = userId + marketId;

  // Create a SHA-256 hash
  const hash = createHash("sha256");
  hash.update(data);

  // Return the hash as a hex string (or you can use base64 if you prefer)
  return hash.digest("hex");
};
