"use client";

import { useState, useCallback } from "react";
import { useWalletClient, usePublicClient } from "wagmi";
import { parseUnits, maxUint256 } from "viem";
import {
  USDM_ADDRESS,
  CELOTIP_ADDRESS,
  ERC20_ABI,
  CELOTIP_ABI,
} from "@/lib/constants";

export type TipStatus =
  | "idle"
  | "approving"
  | "approved"
  | "sending"
  | "success"
  | "error";

export interface TipRecord {
  from: `0x${string}`;
  to: `0x${string}`;
  amount: bigint;
  message: string;
  timestamp: bigint;
}

export interface UseTippingReturn {
  status: TipStatus;
  txHash: `0x${string}` | null;
  errorMessage: string | null;
  sendTip: (params: {
    recipient: `0x${string}`;
    amountCUSD: number;
    message: string;
  }) => Promise<void>;
  recentTips: TipRecord[];
  fetchRecentTips: () => Promise<void>;
  reset: () => void;
}

/**
 * useTipping
 *
 * Manages the full tip flow:
 *  1. Check existing cUSD allowance
 *  2. Approve CeloTip contract if needed
 *  3. Call tip() on the contract
 *  4. Wait for confirmation
 */
export function useTipping(senderAddress?: `0x${string}`): UseTippingReturn {
  const [status, setStatus] = useState<TipStatus>("idle");
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentTips, setRecentTips] = useState<TipRecord[]>([]);

  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const reset = () => {
    setStatus("idle");
    setTxHash(null);
    setErrorMessage(null);
  };

  // ── Check allowance and approve if needed ───────────────────────────────────
  const ensureAllowance = useCallback(
    async (amountWei: bigint) => {
      if (!walletClient || !publicClient || !senderAddress) return;

      const allowance = await publicClient.readContract({
        address: USDM_ADDRESS,
        abi: ERC20_ABI,
        functionName: "allowance",
        args: [senderAddress, CELOTIP_ADDRESS],
      });

      if (allowance < amountWei) {
        setStatus("approving");
        // MiniPay only accepts legacy (pre-EIP-1559) transactions
        const approveTx = await walletClient.writeContract({
          address: USDM_ADDRESS,
          abi: ERC20_ABI,
          functionName: "approve",
          args: [CELOTIP_ADDRESS, maxUint256],
          type: "legacy",
        } as any);
        await publicClient.waitForTransactionReceipt({ hash: approveTx });
        setStatus("approved");
      }
    },
    [walletClient, publicClient, senderAddress]
  );

  // ── Send the tip ────────────────────────────────────────────────────────────
  const sendTip = useCallback(
    async ({
      recipient,
      amountCUSD,
      message,
    }: {
      recipient: `0x${string}`;
      amountCUSD: number;
      message: string;
    }) => {
      if (!walletClient || !publicClient) {
        setErrorMessage("Wallet not connected");
        return;
      }

      if (CELOTIP_ADDRESS === "0x0000000000000000000000000000000000000000") {
        setErrorMessage("Contract not deployed yet — update CELOTIP_ADDRESS in lib/constants.ts");
        return;
      }

      setStatus("idle");
      setErrorMessage(null);
      setTxHash(null);

      try {
        const amountWei = parseUnits(amountCUSD.toString(), 18);

        // Step 1: Ensure cUSD allowance
        await ensureAllowance(amountWei);

        // Step 2: Send tip
        setStatus("sending");
        const hash = await walletClient.writeContract({
          address: CELOTIP_ADDRESS,
          abi: CELOTIP_ABI,
          functionName: "tip",
          args: [recipient, amountWei, message],
          type: "legacy", // MiniPay only accepts legacy transactions (per docs)
        } as any);

        setTxHash(hash);
        await publicClient.waitForTransactionReceipt({ hash });
        setStatus("success");
      } catch (err: any) {
        console.error("Tip failed:", err);
        setStatus("error");
        setErrorMessage(
          err?.shortMessage ?? err?.message ?? "Transaction failed"
        );
      }
    },
    [walletClient, publicClient, ensureAllowance]
  );

  // ── Fetch recent tips from contract ────────────────────────────────────────
  const fetchRecentTips = useCallback(async () => {
    if (!publicClient) return;

    // Skip if contract hasn't been deployed yet (address is still zero placeholder)
    if (CELOTIP_ADDRESS === "0x0000000000000000000000000000000000000000") {
      console.info("CeloTip contract not deployed yet — skipping fetchRecentTips");
      return;
    }

    try {
      const tips = await publicClient.readContract({
        address: CELOTIP_ADDRESS,
        abi: CELOTIP_ABI,
        functionName: "getRecentTips",
        args: [BigInt(0), BigInt(20)],
      });
      // Reverse so newest is first
      setRecentTips([...(tips as TipRecord[])].reverse());
    } catch (err) {
      console.error("Failed to fetch tips:", err);
    }
  }, [publicClient]);

  return {
    status,
    txHash,
    errorMessage,
    sendTip,
    recentTips,
    fetchRecentTips,
    reset,
  };
}
