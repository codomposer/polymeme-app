import { PublicKey } from '@solana/web3.js';
import idl from "@/idl/polymeme.json"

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