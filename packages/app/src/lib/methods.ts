import { BN, Program } from '@coral-xyz/anchor';
import { WalletContextState } from '@solana/wallet-adapter-react';
import { Keypair, PublicKey, Transaction } from '@solana/web3.js';
import { Polymeme } from '@/idl/polymeme';
import { getBuyInstruction, getCreatePredictionInstruction, getInitializeVaultInstruction, getResolveOutcomeInstruction, getSellInstruction, getUpdateVaultInstruction, getWithdrawInstruction } from './instructions';
import { createAssociatedTokenAccountInstruction, getAssociatedTokenAddressSync } from '@solana/spl-token';
import { getVaultPda } from './utils';

export async function initializeVault(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  feeWallet: PublicKey,
  backendWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();

    transaction.add(
      await getInitializeVaultInstruction(program, wallet.publicKey, feeWallet, backendWallet, new BN(creationFee), swapFeePercent)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export async function updateVault(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  feeWallet: PublicKey,
  backendWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();

    transaction.add(
      await getUpdateVaultInstruction(program, wallet.publicKey, feeWallet, backendWallet, new BN(creationFee), swapFeePercent)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export async function createPrediction(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  marketName: string,
  description: string,
  expiresAt: BN,
  queryTokenMint: PublicKey,
  query: number,
  target: BN,
  curveParamA: BN,
  curveParamB: BN,
) {
  console.log("query", query)
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();
    const [vault] = getVaultPda();
    const vaultData = await program.account.vault.fetch(vault);
    const yesTokenKp = Keypair.generate();
    const yesTokenMint = yesTokenKp.publicKey;
    const noTokenKp = Keypair.generate();
    const noTokenMint = noTokenKp.publicKey;

    transaction.add(
      await getCreatePredictionInstruction(
        program,
        wallet.publicKey,
        marketName,
        description,
        queryTokenMint,
        query,
        target,
        vaultData.feeWallet,
        yesTokenMint,
        noTokenMint,
        expiresAt,
        curveParamA,
        curveParamB,
      )
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: false, signers: [yesTokenKp, noTokenKp] });

    await waitForTransactionConfirmation(program, txSignature);

    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

const POLLING_INTERVAL = 5000; // 5 seconds
const TIMEOUT = 60000; // 1 minute

async function waitForTransactionConfirmation(program: Program<Polymeme>, signature: string, timeout: number = TIMEOUT, pollingInterval: number = POLLING_INTERVAL) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const transaction = await program.provider.connection.getTransaction(signature, {
      commitment: "confirmed",
    });

    if (transaction) {
      console.log("Transaction confirmed:", transaction);
      return transaction;
    }

    await new Promise((resolve) => setTimeout(resolve, pollingInterval));
  }

  throw new Error("Transaction was not confirmed within the timeout period.");
}

export async function buy(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  market: PublicKey,
  feeWallet: PublicKey,
  tokenMint: PublicKey,
  amount: BN,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();
    const buyerAta = getAssociatedTokenAddressSync(tokenMint, wallet.publicKey);
    const ataData = await program.provider.connection.getAccountInfo(buyerAta);
    if (!ataData) {
      transaction.add(
        createAssociatedTokenAccountInstruction(wallet.publicKey, buyerAta, wallet.publicKey, tokenMint)
      );
    }

    transaction.add(
      await getBuyInstruction(program, wallet.publicKey, market, feeWallet, tokenMint, amount)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export async function sell(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  market: PublicKey,
  feeWallet: PublicKey,
  tokenMint: PublicKey,
  amount: BN,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();
    const sellerAta = getAssociatedTokenAddressSync(tokenMint, wallet.publicKey);
    const ataData = await program.provider.connection.getAccountInfo(sellerAta);
    if (!ataData) {
      transaction.add(
        createAssociatedTokenAccountInstruction(wallet.publicKey, sellerAta, wallet.publicKey, tokenMint)
      );
    }

    transaction.add(
      await getSellInstruction(program, wallet.publicKey, market, feeWallet, tokenMint, amount)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export async function withdraw(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  market: PublicKey,
  winTokenMint: PublicKey,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();

    const winnerAta = getAssociatedTokenAddressSync(winTokenMint, wallet.publicKey);
    const ataData = await program.provider.connection.getAccountInfo(winnerAta);
    if (!ataData) {
      transaction.add(
        createAssociatedTokenAccountInstruction(wallet.publicKey, winnerAta, wallet.publicKey, winTokenMint)
      );
    }

    transaction.add(
      await getWithdrawInstruction(program, wallet.publicKey, market, winTokenMint)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

export async function resolveOutcome(
  wallet: WalletContextState,
  program: Program<Polymeme>,
  market: PublicKey,
  yesOrNo: boolean,
) {
  if (!wallet.publicKey) return;
  try {
    const transaction = new Transaction();

    transaction.add(
      await getResolveOutcomeInstruction(program, wallet.publicKey, market, yesOrNo)
    );

    const txSignature = await wallet.sendTransaction(transaction, program.provider.connection, { skipPreflight: true });
    const bh = await program.provider.connection.getLatestBlockhash();
    await program.provider.connection.confirmTransaction({
      signature: txSignature,
      blockhash: bh.blockhash,
      lastValidBlockHeight: bh.lastValidBlockHeight,
    }, "confirmed");
    console.log("txSignature", txSignature);
    return txSignature;
  } catch (error) {
    console.log(error);
    return;
  }
}

// export async function callClosePdas(
//   wallet: WalletContextState,
//   program: Program<Polymeme>,
//   pdas: Array<PublicKey>,
// ) {
//   if (!wallet.publicKey || !wallet.signAllTransactions) return;
//   try {
//     const txns = [];
//     let transaction = new Transaction();
//     let cnt = 0;
//     for (const pda of pdas) {
//       transaction.add(
//         await getClosePdaInstruction(program, wallet.publicKey, pda)
//       );
//       cnt++;
//       if (cnt % 10 === 0) {
//         txns.push(transaction);
//         transaction = new Transaction();
//       }
//     }
//     if (cnt % 10 && transaction.instructions.length) txns.push(transaction);
//     const recentBlockhash = await (await program.provider.connection.getLatestBlockhash('finalized')).blockhash;
//     for (const transaction of txns) {
//       transaction.feePayer = wallet.publicKey;
//       transaction.recentBlockhash = recentBlockhash;
//     }
//     const signedTxns = await wallet.signAllTransactions(txns);
//     const txSignatures = [];
//     for (const signedTxn of signedTxns) {
//       const txSignature = await program.provider.connection.sendRawTransaction(signedTxn.serialize(), { skipPreflight: true });
//       txSignatures.push(txSignature);
//     }
//     for (const txSignature of txSignatures) {
//       await program.provider.connection.confirmTransaction(txSignature, "confirmed");
//     }
//     return txSignatures;
//   } catch (error) {
//     console.log(error);
//     return;
//   }
// }