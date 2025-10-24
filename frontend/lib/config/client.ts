import z from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("AMM DEX"),
  NEXT_PUBLIC_APP_ICON: z.string().default("/logo.png"),
  NEXT_PUBLIC_STACKS_NETWORK: z.enum(["mainnet", "testnet", "devnet"]).default("testnet"),
  NEXT_PUBLIC_AMM_CONTRACT_ADDRESS: z.string().default("ST2T9D1D9EJWR3DGSJKBNSRMS1XT8RGWAFZX33XQB"),
  NEXT_PUBLIC_AMM_CONTRACT_NAME: z.string().default("amm"),
});

export type AppConfig = {
  appName: string;
  appIcon: string;
  stacksNetwork: "mainnet" | "testnet" | "devnet"
  ammContractAddress: string;
  ammContractName: string;
  ammContractPrincipal: `${string}.${string}`;
};

export const unparsedEnv = {
  APP_NAME : process.env.NEXT_PUBLIC_APP_NAME,
  APP_ICON: process.env.NEXT_PUBLIC_APP_ICON,
  STACKS_NETWORK: process.env.NEXT_PUBLIC_STACKS_NETWORK,
  AMM_CONTRACT_ADDRESS: process.env.NEXT_PUBLIC_AMM_CONTRACT_ADDRESS,
  AMM_CONTRACT_NAME: process.env.NEXT_PUBLIC_AMM_CONTRACT_NAME,
};

const parsed = envSchema.safeParse(unparsedEnv);

if (!parsed.success) {
  let message = "Invalid environment variables:";
  for (const issue of parsed.error.issues) {
    message += `\n${issue.path.join(".")}: ${issue.message}`;
  }
  throw new Error(message);
}

const config: AppConfig = {
  appName: parsed.data.NEXT_PUBLIC_APP_NAME,
  appIcon: parsed.data.NEXT_PUBLIC_APP_ICON,
  stacksNetwork: parsed.data.NEXT_PUBLIC_STACKS_NETWORK,
  ammContractAddress: parsed.data.NEXT_PUBLIC_AMM_CONTRACT_ADDRESS,
  ammContractName: parsed.data.NEXT_PUBLIC_AMM_CONTRACT_NAME,
  ammContractPrincipal: `${parsed.data.NEXT_PUBLIC_AMM_CONTRACT_ADDRESS}.${parsed.data.NEXT_PUBLIC_AMM_CONTRACT_NAME}`,
};

export default config;
