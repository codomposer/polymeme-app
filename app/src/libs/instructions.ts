import { BN, Program } from '@project-serum/anchor';
import { Keypair, PublicKey, SystemProgram } from '@solana/web3.js';
import { Polymeme } from 'idl/polymeme';
import { getMarketPda, getVaultPda } from './utils';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';

export const getInitializeVaultInstruction = async (
  program: Program<Polymeme>,
  authority: PublicKey,
  feeWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
) => {
  const [vault] = getVaultPda();

  return await program.methods
    .initializeVault({
      feeWallet,
      creationFee,
      swapFeePercent
    })
    .accounts({
      authority,
      vault,
      systemProgram: SystemProgram.programId,
    })
    .instruction();
}

export const getCreatePredictionInstruction = async (
  program: Program<Polymeme>,
  creator: PublicKey,
  marketName: string,
  feeWallet: PublicKey,
  expiresAt: BN,
  queryTokenMint: PublicKey,
  query: number,
  target: BN,
  curveParamA: BN,
  curveParamB: BN,
) => {
  const [vault] = getVaultPda();
  const [market] = getMarketPda(marketName);
  const yesTokenMint = Keypair.generate().publicKey;
  const noTokenMint = Keypair.generate().publicKey;

  return await program.methods
    .createPrediction({
      marketName,
      expiresAt,
      queryTokenMint,
      query,
      target,
      curveParamA,
      curveParamB,
    })
    .accounts({
      creator,
      vault,
      feeWallet,
      market,
      yesTokenMint,
      noTokenMint,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })
    .instruction();
}

export const getBuyInstruction = async (
  program: Program<Polymeme>,
  buyer: PublicKey,
  market: PublicKey,
  feeWallet: PublicKey,
  tokenMint: PublicKey,
  amountSol: BN,
) => {
  const [vault] = getVaultPda();
  const buyerAta = getAssociatedTokenAddressSync(buyer, tokenMint);
  return await program.methods
    .buy({
      amountSol
    })
    .accounts({
      buyer,
      vault,
      market,
      feeWallet,
      tokenMint,
      buyerAta,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })
    .instruction();
}

export const getSellInstruction = async (
  program: Program<Polymeme>,
  seller: PublicKey,
  market: PublicKey,
  feeWallet: PublicKey,
  tokenMint: PublicKey,
  amountToken: BN,
) => {
  const [vault] = getVaultPda();
  const sellerAta = getAssociatedTokenAddressSync(seller, tokenMint);
  return await program.methods
    .sell({
      amountToken
    })
    .accounts({
      seller,
      vault,
      market,
      feeWallet,
      tokenMint,
      sellerAta,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .instruction();
}

export const getWithdrawInstruction = async (
  program: Program<Polymeme>,
  winner: PublicKey,
  market: PublicKey,
  winTokenMint: PublicKey,
) => {
  const winnerAta = getAssociatedTokenAddressSync(winner, winTokenMint);
  return await program.methods
    .withdraw()
    .accounts({
      winner,
      market,
      winTokenMint,
      winnerAta,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .instruction();
}

export const getResolveOutcomeInstruction = async (
  program: Program<Polymeme>,
  creator: PublicKey,
  market: PublicKey,
  queryTokenMint: PublicKey,
  price: BN,
) => {
  return await program.methods
    .resolveOutcome({
      price
    })
    .accounts({
      creator,
      market,
      queryTokenMint,
    })
    .instruction();
}

// export const getClosePdaInstruction = async (
//   program: Program<Polymeme>,
//   authority: PublicKey,
//   pda: PublicKey,
// ) => {
//   return await program.methods
//     .closePda()
//     .accounts({
//       signer: authority,
//       pda,
//       systemProgram: SystemProgram.programId
//     })
//     .instruction();
// }
