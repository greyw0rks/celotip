// scripts/deploy.ts — Enhanced with auto-patch + next steps
// Run: npx hardhat run scripts/deploy.ts --network celo

import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

const CUSD_MAINNET  = "0x765DE816845861e75A25fCA122bb6898B8B1282a";
const CUSD_ALFAJORES = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1";

async function main() {
  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();
  const isMainnet = network.chainId === BigInt(42220);
  const cUSDAddress = isMainnet ? CUSD_MAINNET : CUSD_ALFAJORES;
  const explorerBase = isMainnet
    ? "https://celoscan.io"
    : "https://alfajores.celoscan.io";

  console.log("\n🚀 Deploying CeloTip");
  console.log("─────────────────────────────────────");
  console.log("Network  :", isMainnet ? "Celo Mainnet ✅" : "Alfajores Testnet");
  console.log("Deployer :", deployer.address);
  console.log("cUSD     :", cUSDAddress);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance  :", ethers.formatEther(balance), "CELO\n");

  const CeloTip = await ethers.getContractFactory("CeloTip");
  console.log("⏳ Deploying contract...");
  const celoTip = await CeloTip.deploy(cUSDAddress);
  await celoTip.waitForDeployment();

  const contractAddress = await celoTip.getAddress();
  const deployTx = celoTip.deploymentTransaction();

  console.log("─────────────────────────────────────");
  console.log("✅ CeloTip deployed!");
  console.log("Address  :", contractAddress);
  console.log("Tx hash  :", deployTx?.hash);
  console.log("Explorer :", `${explorerBase}/address/${contractAddress}`);

  // Auto-patch lib/constants.ts
  const constantsPath = path.join(__dirname, "../lib/constants.ts");
  if (fs.existsSync(constantsPath)) {
    let content = fs.readFileSync(constantsPath, "utf8");
    content = content.replace(
      /export const CELOTIP_ADDRESS = "0x[0-9a-fA-F]*" as const;/,
      `export const CELOTIP_ADDRESS = "${contractAddress}" as const;`
    );
    fs.writeFileSync(constantsPath, content);
    console.log("\n📝 Auto-updated lib/constants.ts ✅");
  }

  console.log("\n📋 Next steps:");
  console.log(`  npx hardhat verify --network ${isMainnet ? "celo" : "alfajores"} ${contractAddress} "${cUSDAddress}"`);
  console.log("  npm run dev\n");
}

main().catch((err) => {
  console.error("\n❌ Deploy failed:", err.message ?? err);
  process.exit(1);
});
