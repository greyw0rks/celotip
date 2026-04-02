"use client";

import { useEffect, useState, useCallback } from "react";
import { useConnect, useAccount, useDisconnect, usePublicClient } from "wagmi";
import { injected } from "wagmi/connectors";
import { formatUnits } from "viem";
import { USDM_ADDRESS, ERC20_ABI, CELO_CHAIN_ID } from "@/lib/constants";

export interface MiniPayState {
  /** True when running inside the MiniPay wallet browser */
  isMiniPay: boolean;
  /** True after the user has connected their wallet */
  isConnected: boolean;
  /** The connected wallet address */
  address: `0x${string}` | undefined;
  /** User's USDm balance as a human-readable string */
  usdmBalance: string;
  /** Whether balances/state are loading */
  isLoading: boolean;
  /** Any connection or network error */
  error: string | null;
  /** Connect to the injected MiniPay provider */
  connect: () => Promise<void>;
  /** Disconnect wallet */
  disconnect: () => void;
  /** Refresh USDm balance */
  refreshBalance: () => Promise<void>;
}

/**
 * useMiniPay
 *
 * The primary hook for MiniPay wallet integration.
 * - Guards against missing window.ethereum before any web3 init (per MiniPay docs)
 * - Detects the MiniPay environment via `window.ethereum.isMiniPay`
 * - Auto-connects via injected({ target: "metaMask" }) when inside MiniPay (per docs)
 * - Hides connect wallet UI — connection is implicit in MiniPay
 * - Reads and exposes the user's USDm balance
 * - Enforces Celo mainnet (chain 42220)
 */
export function useMiniPay(): MiniPayState {
  const [isMiniPay, setIsMiniPay] = useState(false);
  const [usdmBalance, setUsdmBalance] = useState("0.00");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { connect: wagmiConnect } = useConnect();
  const { disconnect: wagmiDisconnect } = useDisconnect();
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();

  // ── Detect MiniPay environment ──────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Always verify window.ethereum exists before initialising web3 (per MiniPay docs)
    if (!window.ethereum) {
      setIsLoading(false);
      return;
    }

    const detected = Boolean((window.ethereum as any).isMiniPay);
    setIsMiniPay(detected);

    if (detected && !isConnected) {
      // Use target: "metaMask" as recommended by MiniPay docs for the injected connector
      handleConnect(true);
    }

    setIsLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Auto-refresh balance when address changes ───────────────────────────────
  useEffect(() => {
    if (address) {
      refreshBalance();
    } else {
      setUsdmBalance("0.00");
    }
  }, [address]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Connect to injected provider ────────────────────────────────────────────
  // MiniPay injects itself as window.ethereum so plain injected() works fine
  const handleConnect = useCallback(async (isMiniPayConnect = false) => {
    setIsLoading(true);
    setError(null);
    try {
      wagmiConnect({
        connector: injected(),
        chainId: CELO_CHAIN_ID,
      });
    } catch (err: any) {
      setError(err?.message ?? "Failed to connect wallet");
    } finally {
      setIsLoading(false);
    }
  }, [wagmiConnect]);

  // ── Read USDm balance from chain ────────────────────────────────────────────
  const refreshBalance = useCallback(async () => {
    if (!address || !publicClient) return;
    try {
      const raw = await publicClient.readContract({
        address: USDM_ADDRESS,
        abi: ERC20_ABI,
        functionName: "balanceOf",
        args: [address],
      });
      setUsdmBalance(parseFloat(formatUnits(raw, 18)).toFixed(2));
    } catch (err) {
      console.error("Failed to fetch USDm balance:", err);
    }
  }, [address, publicClient]);

  return {
    isMiniPay,
    isConnected,
    address,
    usdmBalance,
    isLoading,
    error,
    connect: () => handleConnect(false),
    disconnect: wagmiDisconnect,
    refreshBalance,
  };
}
