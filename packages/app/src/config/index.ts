export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL || "https://api.devnet.solana.com";
// "https://patient-empty-rain.solana-mainnet.quiknode.pro/dfba1e28dfc6728a18eef1b0e51e5f4c2db4cc05/";
export const VAULT_NAME = "vault-1";
export const ROOT_DOMAIN =
  process.env.NEXT_PUBLIC_APP_URL || `localhost:${process.env.PORT}`;

export const APP_HOST = ROOT_DOMAIN.includes("localhost")
  ? `http://${ROOT_DOMAIN}`
  : `https://${ROOT_DOMAIN}`;

export const ENVIRONMENT = process.env.NEXT_PUBLIC_ENV || "dev"