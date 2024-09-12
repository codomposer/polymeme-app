import { PublicKey } from "@solana/web3.js"
import { BN } from "@coral-xyz/anchor"
declare global {
  interface VaultData {
    authority: PublicKey
    feeWallet: PublicKey
    backendWallet: PublicKey
    creationFee: BN
    swapFeePercent: number
  }

  interface MarketData {
    creator: PublicKey
    description: string
    name: string
    expiresAt: BN
    queryTokenMint: PublicKey
    query: number
    target: BN
    yesTokenMint: PublicKey
    noTokenMint: PublicKey
    winTokenMint: PublicKey
    yesTokenSupply: BN
    noTokenSupply: BN
    solLiquidityPool: BN
    curveParamA: BN
    curveParamB: BN
  }

  interface ITabMenu {
    id: number
    title: string
    href: string
  }

  interface IGuide {
    id: number
    title: string
    content: string
  }

  interface IRule {
    id: number
    title: string
    content: string
  }

  interface ITask {
    id: number
    title: string
    content: string
  }

  interface Ilog {
    id: number
    address: string
    points: string
  }

  interface IMarket {
    id?: string
    pda: string
    creator: string
    name: string
    description: string
    createdAt: number
    expiresAt: number
    queryTokenMint: string
    query: number
    target: number
    yesTokenMint: string
    noTokenMint: string
    curveParamA: number
    curveParamB: number
    pot: number
    holders?: number
    activities?: number
  }

  interface IActivity {
    id?: string
    userId: string
    amount: number
    type: string // "buy", "sell"
    queryTokenMint: string
    solAmount: number
    timestamp: number
  }

  interface ISubComment {
    id?: string
    userId: string
    content: string
    timestamp: number
    parentCommentId: string | null
  }

  interface IComment {
    id?: string
    userId: string
    content: string
    timestamp: number
    parentCommentId: string | null
    replies?: ISubComment[]
  }

  interface IReply {
    id: number
    address: string
    time: string
    content: string
  }

  interface IProfile {
    id?: string
    address: string
    createdAt: number
    image: string
    name: string
    pointsTotal: number
  }

  interface ICreateMarketInput {
    queryToken: string
    expireAt: Date | null
    expireTimeZone: string
    targetUSD: number
    targetSol: number
  }

  interface ToastOptions {
    title?: string
    description?: string
    duration?: number
    position?: ToastPositionWithLogical
    variant?: ToastVariant
    isClosable?: boolean
    icon?: ReactNode
    backgroundColor?: string
    fontWeight?: string
    fontSize?: string
    lineHeight?: string
    color?: string
    border?: string
    borderColor?: string
    borderRadius?: string
    containerStyle?: StyleProps
  }
}
