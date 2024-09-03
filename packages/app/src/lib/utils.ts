import { Connection, PublicKey } from '@solana/web3.js';
import idl from "@/idl/polymeme.json"
import { getAccount } from "@solana/spl-token";

export const shortenWalletAddress = (address: string): string => {
  if (address.length < 12) {
    return ""
  }

  const firstPart = address.substring(0, 4);
  const lastPart = address.substring(address.length - 4);

  return `${firstPart}..${lastPart}`;
}

export const waitForTwoSeconds = (callback: () => void) => {
  setTimeout(() => {
    callback();
  }, 2000);
}

export const isValidPublicKey = (address: string): boolean => {
  try {
    return PublicKey.isOnCurve(new PublicKey(address))
  } catch (error) {
    return false;
  }
}

export const getVaultPda = (
  programId: PublicKey = new PublicKey(idl.metadata.address),
) => {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("vault"),
    ],
    programId
  );
};

export const getMarketPda = (
  name: string,
  programId: PublicKey = new PublicKey(idl.metadata.address)
) => {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("market"),
      Buffer.from(name),
    ],
    programId
  );
};

export const getTokenMintAddress = async (accountAddress: string, connection: Connection): Promise<string> => {
  const accountPublicKey = new PublicKey(accountAddress);

  const tokenAccountInfo = await getAccount(connection, accountPublicKey);

  const mintAddress = tokenAccountInfo.mint.toBase58();

  return mintAddress;
}