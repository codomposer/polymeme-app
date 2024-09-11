import devnet from "./idl.devnet.json";
import staging from "./idl.staging.json";
import production from "./idl.production.json";
import type { Polymeme } from "./polymeme";

const env = process.env.NEXT_PUBLIC_ENV || "dev";

const envIdl = {
  staging: staging,
  dev: devnet,
  main: production
};

let _idl;
// @ts-ignore
if (envIdl[env]) {
  // @ts-ignore
  _idl = envIdl[env];
  console.log(`Using ${_idl?.metadata?.address} IDL.`);
} else {
  _idl = devnet;
  console.warn(`No IDL found for env ${env}. Using devnet IDL.`);
}

export const idl = _idl;
export type PolymemeIdlType = Polymeme;
