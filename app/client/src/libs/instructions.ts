import { BN, Program } from '@coral-xyz/anchor';
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from '@solana/web3.js';
import { Polymeme } from 'idl/polymeme';
import { getMarketPda, getMetadataPda, getVaultPda, METADATA_PROGRAM_ID } from './utils';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';

export const getInitializeVaultInstruction = async (
  program: Program<Polymeme>,
  authority: PublicKey,
  feeWallet: PublicKey,
  backendWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
) => {
  const [vault] = getVaultPda();

  return await program.methods
    .initializeVault({
      feeWallet,
      creationFee,
      swapFeePercent,
      backendWallet,
    })
    .accounts({
      authority,
      vault,
      systemProgram: SystemProgram.programId,
    })
    .instruction();
}

export const getUpdateVaultInstruction = async (
  program: Program<Polymeme>,
  authority: PublicKey,
  feeWallet: PublicKey,
  backendWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
) => {
  const [vault] = getVaultPda();

  return await program.methods
    .updateVault({
      feeWallet,
      creationFee,
      swapFeePercent,
      backendWallet,
    })
    .accounts({
      authority,
      vault,
    })
    .instruction();
}

export const getCreatePredictionInstruction = async (
  program: Program<Polymeme>,
  creator: PublicKey,
  marketType: number,
  name: string,
  ticker: string,
  description: string,
  iconUrl: string,
  bannerUrl: string,
  queryTokenMint: PublicKey,
  query: number,
  target: BN,
  feeWallet: PublicKey,
  yesTokenMint: PublicKey,
  noTokenMint: PublicKey,
  expiresAt: BN,
  curveParamA: BN,
  curveParamB: BN,
) => {
  const [vault] = getVaultPda();
  const [market] = getMarketPda(name);
  const [yesMetadataAccount] = getMetadataPda(yesTokenMint);
  const [noMetadataAccount] = getMetadataPda(noTokenMint);


  return await program.methods
    .createPrediction({
      name,
      ticker,
      description,
      iconUrl,
      bannerUrl,
      marketType,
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
      yesMetadataAccount,
      noMetadataAccount,
      rent: SYSVAR_RENT_PUBKEY,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      tokenMetadataProgram: METADATA_PROGRAM_ID,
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
  const buyerAta = getAssociatedTokenAddressSync(tokenMint, buyer);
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
  const sellerAta = getAssociatedTokenAddressSync(tokenMint, seller);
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
      systemProgram: SystemProgram.programId,
    })
    .instruction();
}

export const getWithdrawInstruction = async (
  program: Program<Polymeme>,
  winner: PublicKey,
  market: PublicKey,
  winTokenMint: PublicKey,
) => {
  const winnerAta = getAssociatedTokenAddressSync(winTokenMint, winner);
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
  backend: PublicKey,
  market: PublicKey,
  yesOrNo: boolean,
) => {
  const [vault] = getVaultPda();
  return await program.methods
    .resolveOutcome({
      yesOrNo
    })
    .accounts({
      backend,
      vault,
      market,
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
