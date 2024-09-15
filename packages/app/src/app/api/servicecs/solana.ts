import { AnchorProvider, Program } from "@coral-xyz/anchor";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  sendAndConfirmTransaction,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import NodeWallet from "@coral-xyz/anchor/dist/cjs/nodewallet";

import { idl, PolymemeIdlType } from "@/idl";

import keypairArray from "./keypair.json";
import { SOLANA_RPC_URL } from "@/config";
import { waitForTransactionConfirmation } from "@/lib/utils";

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
    preflightCommitment: "processed",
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
      yesOrNo,
    })
    .accounts({
      backend,
      vault,
      market,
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
        skipPreflight: true,
      }
    );

    await waitForTransactionConfirmation(program, txSignature);
    console.log("txSignature", txSignature);

    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export const sendSolToUser = async (
  userWalletAddress: string,
  amountInSol: number
): Promise<string> => {
  try {
    const connection = new Connection(SOLANA_RPC_URL, "confirmed");
    const backendWallet = loadBackendWallet();
    const userPublicKey = new PublicKey(userWalletAddress);

    // Calculate the amount to send (convert SOL to lamports)
    const amountInLamports = amountInSol * LAMPORTS_PER_SOL;

    // Create a transaction to send SOL
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: backendWallet.publicKey,
        toPubkey: userPublicKey,
        lamports: amountInLamports,
      })
    );

    // Send the transaction and confirm it
    const txSignature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [backendWallet]
    );

    console.log("txSignature", txSignature);
    return txSignature;
  } catch (err) {
    console.error("Error sending SOL:", err);
    throw new Error("Failed to send SOL");
  }
};
