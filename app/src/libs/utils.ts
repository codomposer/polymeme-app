import { PublicKey } from '@solana/web3.js';
import idl from 'idl/polymeme.json';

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