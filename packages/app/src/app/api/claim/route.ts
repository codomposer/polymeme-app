import { NextRequest, NextResponse } from "next/server";
import { ProfileModel } from "@/models/Profile";
import { sendSolToUser } from "../servicecs/solana";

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
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const txSignature = await sendSolToUser(address, profile.pointsTotal / 1000);
    if (!txSignature) {
      return NextResponse.json(
        { error: "Failed to send sol to user" },
        { status: 500 }
      );
    } else {
      await ProfileModel.update(address, {
        pointsTotal: 0,
      });
      return NextResponse.json({ txSignature });
    }
  } catch (error) {
    console.log("error", error);
    return NextResponse.json(
      { error: "Failed to get claim" },
      { status: 500 }
    );
  }
}
