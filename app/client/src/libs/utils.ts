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

export const METADATA_PROGRAM_ID = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

export const getMetadataPda = (
  mint: PublicKey,
  programId: PublicKey = METADATA_PROGRAM_ID
) => {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("metadata"),
      programId.toBuffer(),
      mint.toBuffer(),
    ],
    programId
  );
};