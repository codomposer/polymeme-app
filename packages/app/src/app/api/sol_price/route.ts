import axios from "axios";
import { NextResponse } from "next/server";

export async function GET() {
  console.log("sol-price");
  try {
    const res = await axios.get(`https://cryptoprices.cc/SOL/`);

    return NextResponse.json({ price: res.data });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to get markets" },
      { status: 500 }
    );
  }
}
