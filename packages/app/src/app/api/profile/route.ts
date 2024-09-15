import { NextRequest, NextResponse } from "next/server";
import { ProfileModel } from "@/models/Profile";
import { shortenWalletAddress } from "@/lib/utils";

export async function GET(req: NextRequest) {
  console.log("profile-service");
  try {
    const { searchParams } = new URL(req.url);
    const address = searchParams.get("address");
    if (!address) {
      return NextResponse.json({});
    }

    const profile = await ProfileModel.get(address);
    if (!profile) {
      const profile = await ProfileModel.create(address, {
        address,
        createdAt: Math.floor(new Date().getTime() / 1000),
        image: "",
        name: shortenWalletAddress(address),
        pointsTotal: 0,
      });

      return NextResponse.json(profile);
    }
    return NextResponse.json(profile);
  } catch (error) {
    console.log("error", error);
    return NextResponse.json(
      { error: "Failed to get profiles" },
      { status: 500 }
    );
  }
}
