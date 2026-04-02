"use client";

import { useEffect, useState } from "react";
import { useMiniPay } from "@/hooks/useMiniPay";
import { useTipping } from "@/hooks/useTipping";
import { SendTipModal } from "@/components/SendTipModal";
import { Leaderboard } from "@/components/Leaderboard";

export default function Home() {
  const {
    isMiniPay,
    isConnected,
    address,
    usdmBalance,
    isLoading,
    connect,
    disconnect,
  } = useMiniPay();

  const { status, txHash, errorMessage, sendTip, recentTips, fetchRecentTips, reset } =
    useTipping(address);

  const [showModal, setShowModal] = useState(false);

  // Load tips on mount and after a successful tip
  useEffect(() => {
    fetchRecentTips();
  }, []);

  useEffect(() => {
    if (status === "success") {
      fetchRecentTips();
    }
  }, [status]);

  const handleCloseModal = () => {
    setShowModal(false);
    reset();
  };

  return (
    <main className="min-h-screen max-w-lg mx-auto px-4 pb-28">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 bg-[#FCFAF7]/90 backdrop-blur-md pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              Celo<span className="text-[#35D07F]">Tip</span>
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">Community rewards on Celo</p>
          </div>

          {/* Wallet badge — hidden in MiniPay (connection is implicit per docs) */}
          {isConnected && address ? (
            !isMiniPay && (
              <button
                onClick={disconnect}
                className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm"
              >
                <span className="w-2 h-2 bg-[#35D07F] rounded-full" />
                <span className="text-xs font-mono text-gray-600">
                  {address.slice(0, 6)}…{address.slice(-4)}
                </span>
              </button>
            )
          ) : (
            // Only show Connect button outside MiniPay — MiniPay auto-connects
            !isMiniPay && (
              <button
                onClick={connect}
                disabled={isLoading}
                className="bg-[#35D07F] text-white text-sm font-semibold px-4 py-2 rounded-xl disabled:opacity-50"
              >
                {isLoading ? "…" : "Connect"}
              </button>
            )
          )}
        </div>

        {/* cUSD Balance strip */}
        {isConnected && (
          <div className="mt-3 bg-gradient-to-r from-[#35D07F] to-[#6C4FA3] rounded-2xl p-4 text-white">
            <p className="text-xs font-medium opacity-75">Your USDm balance</p>
            <p className="text-3xl font-black mt-0.5">{usdmBalance}</p>
            <p className="text-xs opacity-75 mt-0.5">USDm</p>

            {isMiniPay && (
              <span className="mt-2 inline-flex items-center gap-1 bg-white/20 rounded-full px-2 py-0.5 text-xs">
                ⚡ MiniPay
              </span>
            )}
          </div>
        )}
      </header>

      {/* ── Not connected state ─────────────────────────────────────────────── */}
      {!isConnected && !isLoading && (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">💸</p>
          <h2 className="text-xl font-bold mb-2">Welcome to CeloTip</h2>
          <p className="text-gray-500 text-sm max-w-xs mx-auto mb-8">
            Send cUSD tips to community members and build on-chain reputation.
          </p>
          <button
            onClick={connect}
            className="bg-[#35D07F] text-white font-bold px-8 py-4 rounded-2xl text-base"
          >
            Connect Wallet
          </button>
        </div>
      )}

      {/* ── Leaderboard ─────────────────────────────────────────────────────── */}
      {(isConnected || recentTips.length > 0) && (
        <div className="mt-2">
          <Leaderboard tips={recentTips} currentAddress={address} />
        </div>
      )}

      {/* ── Floating Send Tip button ─────────────────────────────────────────── */}
      {isConnected && (
        <div className="fixed bottom-0 left-0 right-0 flex justify-center p-4 safe-bottom bg-gradient-to-t from-[#FCFAF7] to-transparent pointer-events-none">
          <button
            onClick={() => setShowModal(true)}
            className="pointer-events-auto bg-[#35D07F] text-white font-bold px-10 py-4 rounded-full shadow-xl text-base active:scale-95 transition-transform"
          >
            💸 Send Tip
          </button>
        </div>
      )}

      {/* ── Modal ───────────────────────────────────────────────────────────── */}
      {showModal && (
        <SendTipModal
          onClose={handleCloseModal}
          onSend={sendTip}
          status={status}
          txHash={txHash}
          errorMessage={errorMessage}
          usdmBalance={usdmBalance}
        />
      )}
    </main>
  );
}
