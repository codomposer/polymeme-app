import moment from "moment";
import { Program } from "@coral-xyz/anchor";
import { getAccount } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";
import { idl, PolymemeIdlType } from "@/idl";
import { MarketModel } from "@/models/Market";

export const shortenWalletAddress = (address: string): string => {
  if (!address?.length || address.length < 12) {
    return "";
  }

  const firstPart = address.substring(0, 4);
  const lastPart = address.substring(address.length - 4);

  return `${firstPart}..${lastPart}`;
};

export const waitForTwoSeconds = (callback: () => void) => {
  setTimeout(() => {
    callback();
  }, 2000);
};

export const isValidPublicKey = (address: string): boolean => {
  try {
    return PublicKey.isOnCurve(new PublicKey(address));
  } catch (error) {
    return false;
  }
};

export const getVaultPda = (
  programId: PublicKey = new PublicKey(idl.metadata.address)
) => {
  return PublicKey.findProgramAddressSync([Buffer.from("vault")], programId);
};

export const getMarketPda = (
  name: string,
  programId: PublicKey = new PublicKey(idl.metadata.address)
) => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("market"), Buffer.from(name)],
    programId
  );
};

export const getTokenMintAddress = async (
  accountAddress: string,
  connection: Connection
): Promise<string> => {
  const accountPublicKey = new PublicKey(accountAddress);
  const tokenAccountInfo = await getAccount(connection, accountPublicKey);
  const mintAddress = tokenAccountInfo.mint.toBase58();

  return mintAddress;
};

export const getExpireTime = (timestamp: number): string => {
  const now = moment();
  const futureTime = moment.unix(timestamp);
  const delta = moment.duration(futureTime.diff(now));

  let timeString = "";

  if (delta.asMilliseconds() < 0) {
    timeString = "Closed";
  } else if (delta.asHours() <= 1) {
    timeString = "Closes in 1h";
  } else if (delta.asHours() < 24) {
    const hours = Math.ceil(delta.asHours());
    timeString = `Closes in ${hours}h`;
  } else {
    const days = Math.ceil(delta.asDays());
    timeString = `Closes in ${days} day${days > 1 ? "s" : ""}`;
  }

  return timeString;
};

export const timeAgoFromTimestamp = (timestamp: number): string => {
  const now = moment();
  const pastTime = moment.unix(timestamp);
  const delta = moment.duration(now.diff(pastTime));

  if (delta.asHours() < 24) {
    if (delta.asHours() < 1) {
      const mins = Math.floor(delta.asMinutes());
      return `${mins} m${mins !== 1 ? "s" : ""} ago`;
    } else {
      const hours = Math.floor(delta.asHours());
      return `${hours} hr${hours !== 1 ? "s" : ""} ago`;
    }
  } else {
    const days = Math.floor(delta.asDays());
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  }
};

export const formatLocalTimeFromTimestamp = (timestamp: number): string => {
  return moment.unix(timestamp).local().format("DD MMM, YYYY, HH:mm");
};

export const getPassedHoursFromTimestamp = (timestamp: number): number => {
  const now = moment();
  const pastTime = moment.unix(timestamp);
  const passedHours = now.diff(pastTime, "h");

  return passedHours;
};

export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const POLLING_INTERVAL = 5000; // 5 seconds
const TIMEOUT = 60000; // 1 minute

export const waitForTransactionConfirmation = async (
  program: Program<PolymemeIdlType>,
  signature: string,
  timeout: number = TIMEOUT,
  pollingInterval: number = POLLING_INTERVAL
) => {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const transaction = await program.provider.connection.getTransaction(
      signature,
      {
        commitment: "confirmed",
      }
    );

    if (transaction) {
      return transaction;
    }

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error("Transaction was not confirmed within the timeout period.");
};

export async function waitForNewMarketWasAdded(
  marketPda: string,
  timeout: number = TIMEOUT,
  pollingInterval: number = POLLING_INTERVAL
) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      const market = await MarketModel.get(marketPda);

      if (market) {
        return market;
      }
    } catch (error) {}

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error("Transaction was not confirmed within the timeout period.");
}

export const isObjectEmpty = (obj: Record<string, unknown>): boolean => {
  return Object.keys(obj).length === 0 && obj.constructor === Object;
};

export const addMinutes = (date: Date, minutes: number) => {
  return new Date(date.getTime() + minutes * 60000);
};

export const addDays = (date: Date, days: number) => {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
};

// Function to determine the precision of decimal places based on the smallest value
export const calculatePrecision = (data: Record<string, any>[]) => {
  const smallestValue = Math.min(...data.map((item) => Math.abs(item.value)));

  // Determine precision dynamically based on the smallest value
  if (smallestValue < 0.00001) {
    return { precision: 6, minMove: 0.000001 };
  } else if (smallestValue < 0.0001) {
    return { precision: 5, minMove: 0.00001 };
  } else if (smallestValue < 0.001) {
    return { precision: 4, minMove: 0.0001 };
  } else if (smallestValue < 0.01) {
    return { precision: 3, minMove: 0.001 };
  } else {
    return { precision: 2, minMove: 0.01 }; // Default precision
  }
};
