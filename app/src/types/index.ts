import { PublicKey } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';

export type VaultData = {
  authority: PublicKey,
  feeWallet: PublicKey,
  backendWallet: PublicKey,
  creationFee: BN,
  swapFeePercent: number,
}

export type MarketData = {
  creator: PublicKey;
  description: string;
  marketName: string,
  expiresAt: BN,
  queryTokenMint: PublicKey,
  query: number,
  target: BN,
  yesTokenMint: PublicKey,
  noTokenMint: PublicKey,
  winTokenMint: PublicKey,
  yesTokenSupply: BN,
  noTokenSupply: BN,
  solLiquidityPool: BN,
  curveParamA: BN,
  curveParamB: BN,
}