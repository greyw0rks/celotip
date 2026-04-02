// scripts/preflight.ts
// Checks your wallet is funded and config is correct before deploying
// Run: npx hardhat run scripts/preflight.ts --network celo

import { ethers } from "hardhat";

const CUSD_ADDRESS = "0x765DE816845861e75A25fCA122bb6898B8B1282a";
const MIN_CELO_FOR_GAS = ethers.parseEther("0.01"); // ~$0.01 worth of CELO

const ERC20_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function symbol() view returns (string)",
];

async function main() {
  console.log("\n🔍 CeloTip Deployment Preflight Check\n");

  const [deployer] = await ethers.getSigners();
  const provider = ethers.provider;

  // 1. Wallet address
  console.log("📍 Deployer address:", deployer.address);

  // 2. Network check
  const network = await provider.getNetwork();
  const isCeloMainnet = network.chainId === BigInt(42220);
  console.log(
    `🔗 Network: ${network.name} (chainId: ${network.chainId}) ${isCeloMainnet ? "✅" : "❌ (expected 42220 for Celo mainnet)"}`
  );

  // 3. CELO balance (for gas)
  const celoBalance = await provider.getBalance(deployer.address);
  const hasEnoughGas = celoBalance >= MIN_CELO_FOR_GAS;
  console.log(
    `⛽ CELO balance: ${ethers.formatEther(celoBalance)} CELO ${hasEnoughGas ? "✅" : "❌ (need at least 0.01 CELO for gas)"}`
  );

  // 4. cUSD balance (informational)
  const cusd = new ethers.Contract(CUSD_ADDRESS, ERC20_ABI, provider);
  const cusdBalance = await cusd.balanceOf(deployer.address);
  console.log(`💵 cUSD balance: ${ethers.formatUnits(cusdBalance, 18)} cUSD`);

  // 5. Compile check
  console.log("\n🔨 Checking contract compilation...");
  try {
    await ethers.getContractFactory("CeloTip");
    console.log("✅ CeloTip compiles successfully");
  } catch (e: any) {
    console.log("❌ Compilation failed:", e.message);
    process.exit(1);
  }

  // Summary
  console.log("\n" + "─".repeat(50));
  if (!isCeloMainnet || !hasEnoughGas) {
    console.log("❌ Fix the issues above before deploying.\n");
    if (!hasEnoughGas) {
      console.log(
        `   → Fund ${deployer.address} with at least 0.01 CELO on Celo mainnet`
      );
      console.log(
        `   → Get CELO at: https://app.ubeswap.org or any CEX (Binance, Coinbase)\n`
      );
    }
    process.exit(1);
  } else {
    console.log("✅ All checks passed! Ready to deploy.\n");
    console.log("Run: npx hardhat run scripts/deploy.ts --network celo\n");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
