// deploy.mjs — compiles CeloTip.sol and deploys using viem, no hardhat needed
// Run from the celotip project root: node scripts/deploy.mjs

import { createWalletClient, createPublicClient, http } from "viem";
import { celo } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ── Load private key from .env ─────────────────────────────────────────────
const envPath = resolve(ROOT, ".env");
if (!existsSync(envPath)) {
  console.error('❌ No .env file found. Run: echo "PRIVATE_KEY=0x..." > .env');
  process.exit(1);
}
const env = readFileSync(envPath, "utf8");
const PRIVATE_KEY = env.match(/PRIVATE_KEY=(.+)/)?.[1]?.trim();
if (!PRIVATE_KEY || !PRIVATE_KEY.startsWith("0x")) {
  console.error("❌ PRIVATE_KEY not found or invalid in .env");
  process.exit(1);
}

const USDM_ADDRESS = "0x765DE816845861e75A25fCA122bb6898B8B1282a";
const SOL_PATH = resolve(ROOT, "contracts/CeloTip.sol");

// ── Install solc if needed and compile ────────────────────────────────────
console.log("🔨 Compiling CeloTip.sol...");
try {
  execSync("npm list solc --depth=0 2>/dev/null || npm install --save-dev solc", {
    cwd: ROOT, stdio: "inherit",
  });
} catch {}

const solc = (await import(resolve(ROOT, "node_modules/solc/index.js"))).default;
const source = readFileSync(SOL_PATH, "utf8");

const input = {
  language: "Solidity",
  sources: { "CeloTip.sol": { content: source } },
  settings: {
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
    optimizer: { enabled: true, runs: 200 },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
if (output.errors?.some((e) => e.severity === "error")) {
  console.error("❌ Compilation errors:");
  output.errors.forEach((e) => console.error(e.formattedMessage));
  process.exit(1);
}

const contract = output.contracts["CeloTip.sol"]["CeloTip"];
const bytecode = "0x" + contract.evm.bytecode.object;
const abi = contract.abi;
console.log("✅ Compiled\n");

// ── Deploy ────────────────────────────────────────────────────────────────
const account = privateKeyToAccount(PRIVATE_KEY);
const walletClient = createWalletClient({ account, chain: celo, transport: http("https://forno.celo.org") });
const publicClient = createPublicClient({ chain: celo, transport: http("https://forno.celo.org") });

console.log("🚀 Deploying CeloTip");
console.log("─────────────────────────────────");
console.log("Deployer :", account.address);

const balance = await publicClient.getBalance({ address: account.address });
console.log("Balance  :", (Number(balance) / 1e18).toFixed(4), "CELO");
if (balance === 0n) { console.error("❌ No CELO for gas"); process.exit(1); }

console.log("\n⏳ Deploying...");
const hash = await walletClient.deployContract({ abi, bytecode, args: [USDM_ADDRESS] });
console.log("📡 Tx:", hash);
console.log("⏳ Waiting for confirmation...");

const receipt = await publicClient.waitForTransactionReceipt({ hash });
const contractAddress = receipt.contractAddress;

console.log("─────────────────────────────────");
console.log("✅ Deployed:", contractAddress);
console.log("🔍 https://celoscan.io/address/" + contractAddress);

// ── Patch constants.ts ────────────────────────────────────────────────────
const constantsPath = resolve(ROOT, "lib/constants.ts");
try {
  let content = readFileSync(constantsPath, "utf8");
  content = content.replace(
    /export const CELOTIP_ADDRESS = "0x[0-9a-fA-F]*" as const;/,
    `export const CELOTIP_ADDRESS = "${contractAddress}" as const;`
  );
  writeFileSync(constantsPath, content);
  console.log("\n📝 lib/constants.ts updated ✅");
} catch {
  console.log(`\n⚠️  Update manually: CELOTIP_ADDRESS = "${contractAddress}"`);
}
console.log("\n✅ Done — run: npm run dev\n");
