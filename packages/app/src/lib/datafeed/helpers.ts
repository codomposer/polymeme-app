"use client";

import { collection, getDocs, query } from "firebase/firestore";
import {
  DatafeedConfiguration,
  Exchange,
  ResolutionString
} from "../../../public/static/charting_library";
import { db } from "@/services/firebase";

export interface allSymbolType {
  symbol: string;
  full_name: string;
  description: string;
  exchange: string;
  type: string;
  ticker: string;
  mint: string;
}

export const configurationData: DatafeedConfiguration = {
  supported_resolutions: [
    // "1S",
    "1",
    "3",
    "5",
    "15",
    "30"
    /*"60",
      "120",
      "240",
      "360",
      "D",
      "W",
      "M",*/
  ] as ResolutionString[],
  exchanges: [
    {
      value: "Ape",
      name: "Ape",
      desc: "Ape"
    }
  ],
  symbols_types: [
    {
      name: "crypto",
      value: "crypto"
    }
  ]
};

export function generateSymbol(
  exchange: string,
  fromSymbol: string,
  toSymbol: string
) {
  const short = `${fromSymbol}/${toSymbol}`;
  return {
    short,
    full: `${exchange}:${short}`
  };
}

export async function makeApiRequest(path: string) {
  try {
    const response = await fetch(`https://min-api.cryptocompare.com/${path}`);
    return response.json();
  } catch (error: any) {
    throw new Error(`CryptoCompare request error: ${error.status}`);
  }
}

export function getNextDailyBarTime(barTime: number) {
  const date = new Date(barTime);
  date.setMinutes(date.getMinutes() + 1);
  date.setSeconds(0);
  date.setMilliseconds(0);
  return date.getTime();
}

export function getTokenPrice(trade: any) {
  if(!trade)
    return null
  
  let tokenAmount = trade.virtualTokenReserves
  let solAmount = trade.virtualSolReserves
  /*let tokenAmount =
    typeof trade?.tokenAmount === "string"
      ? deformatNumber(trade?.tokenAmount)
      : trade?.tokenAmount;
  let solAmount =
    typeof trade?.solAmount === "string"
      ? deformatNumber(trade?.solAmount)
      : trade?.solAmount;
  */
  return solAmount / tokenAmount ?? 0;
}

export function parseFullSymbol(fullSymbol: string) {
  const match = fullSymbol.match(/^(\w+):(\w+)\/(\w+)$/);
  if (!match) {
    return null;
  }

  return {
    exchange: match[1],
    fromSymbol: match[2],
    toSymbol: match[3]
  };
}

export async function getAllSymbols() {
  const tokenQuery = query(collection(db, "tokens"));

  const querySnapshot = await getDocs(tokenQuery);
  const tokens: any = [];

  querySnapshot.forEach((doc) => {
    tokens.push(doc.data());
  });
  let allSymbols: allSymbolType[] = [];

  tokens.forEach((token: any) => {
    const symbol = generateSymbol("Ape", token.symbol, "SOL");
    allSymbols.push({
      mint: token.mint,
      symbol: symbol.short,
      full_name: symbol.full,
      description: symbol.short,
      exchange: "Ape",
      type: "crypto",
      ticker: token.symbol
    });
  });

  return allSymbols;
}
