import { PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
declare global {
  interface VaultData {
    authority: PublicKey;
    feeWallet: PublicKey;
    backendWallet: PublicKey;
    creationFee: BN;
    swapFeePercent: number;
  }

  interface MarketData {
    creator: PublicKey;
    description: string;
    name: string;
    expiresAt: BN;
    queryTokenMint: PublicKey;
    query: number;
    target: BN;
    yesTokenMint: PublicKey;
    noTokenMint: PublicKey;
    winTokenMint: PublicKey;
    yesTokenSupply: BN;
    noTokenSupply: BN;
    solLiquidityPool: BN;
    curveParamA: BN;
    curveParamB: BN;
  }

  interface ITabMenu {
    id: number;
    title: string;
    href: string;
  }

  interface IGuide {
    id: number;
    title: string;
    content: string;
  }

  interface IRule {
    id: number;
    title: string;
    content: string;
  }

  interface ITask {
    id: number;
    title: string;
    content: string;
  }

  interface Ilog {
    id: number;
    address: string;
    points: string;
  }

  interface IMarket {
    id?: string;
    pda: string;
    creator: string;
    name: string;
    description: string;
    createdAt: number;
    expiresAt: number;
    queryTokenMint: string;
    query: number;
    target: number;
    yesTokenMint: string;
    noTokenMint: string;
    curveParamA: number;
    curveParamB: number;
  }

  interface IActivity {
    id: number;
    address: string;
    type: string; // "bought", "sold"
    token: string; // "yes", "no"
    tokenAmount: number;
    solAmount: string;
    totalSol: string;
    time: string;
  }

  interface IReply {
    id: number;
    address: string;
    time: string;
    content: string;
  }

  interface IComment {
    id: number;
    address: string;
    time: string;
    content: string;
    replies?: IReply[];
  }

  interface ICreateMarketInput {
    queryToken: string;
    expireAt: Date | null;
    expireTimeZone: string;
    targetUSD: number;
    targetSol: number;
  }

  interface ToastOptions {
    title?: string;
    description?: string;
    duration?: number;
    position?: ToastPositionWithLogical;
    variant?: ToastVariant;
    isClosable?: boolean;
    icon?: ReactNode;
    backgroundColor?: string;
    fontWeight?: string;
    fontSize?: string;
    lineHeight?: string;
    color?: string;
    border?: string;
    borderColor?: string;
    borderRadius?: string;
    containerStyle?: StyleProps;
  }

  interface PurchaseDetails {
    buyer: string;
    market: string;
    tokenMint: string;
    amountSOL: number;
    tokensMinted: number;
    timestamp: number;
  }
}
