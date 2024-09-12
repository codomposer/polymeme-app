import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet";

import { idl, PolymemeIdlType } from "@/idl";

import keypairArray from "./keypair.json";
import { SOLANA_RPC_URL } from "@/config";

export const PROGRAM_ID = new PublicKey(idl.metadata.address);

const loadBackendWallet = (): Keypair => {
  return Keypair.fromSecretKey(new Uint8Array(keypairArray));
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

export const useProgram = (): Program<PolymemeIdlType> => {
  const connection = new Connection(SOLANA_RPC_URL); // Use appropriate Solana RPC URL
  let keypair = loadBackendWallet();
  console.log("Loaded Backend Wallet: ", keypair.publicKey.toString());
  const provider = new AnchorProvider(connection, new NodeWallet(keypair), {
    preflightCommitment: "processed"
  });

  const program = new Program<PolymemeIdlType>(
    idl as any,
    PROGRAM_ID,
    provider
  );

  return program;
};

export const getResolveOutcomeInstruction = async (
  program: Program<PolymemeIdlType>,
  backend: PublicKey,
  market: PublicKey,
  yesOrNo: boolean
) => {
  const [vault] = getVaultPda();
  return await program.methods
    .resolveOutcome({
      yesOrNo
    })
    .accounts({
      backend,
      vault,
      market
    })
    .instruction();
};

export async function resolveOutcome(
  program: Program<PolymemeIdlType>,
  marketName: string,
  yesOrNo: boolean
) {
  const backendWallet = loadBackendWallet();
  const market = getMarketPda(marketName);

  try {
    const transaction = new Transaction();

    transaction.add(
      await getResolveOutcomeInstruction(
        program,
        backendWallet.publicKey,
        market[0],
        yesOrNo
      )
    );

    const txSignature = await program.provider.connection.sendTransaction(
      transaction,
      [backendWallet],
      {
        skipPreflight: true
      }
    );
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction(
      {
        signature: txSignature,
        blockhash: bh.blockhash,
        lastValidBlockHeight: bh.lastValidBlockHeight
      },
      "confirmed"
    );
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}
