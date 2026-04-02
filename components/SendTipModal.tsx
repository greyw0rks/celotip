"use client";

import { useState } from "react";
import { TIP_PRESETS } from "@/lib/constants";
import { TipStatus } from "@/hooks/useTipping";

interface SendTipModalProps {
  onClose: () => void;
  onSend: (params: {
    recipient: `0x${string}`;
    amountCUSD: number;
    message: string;
  }) => Promise<void>;
  status: TipStatus;
  txHash: string | null;
  errorMessage: string | null;
  usdmBalance: string;
}

export function SendTipModal({
  onClose,
  onSend,
  status,
  txHash,
  errorMessage,
  usdmBalance,
}: SendTipModalProps) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState<number>(1);
  const [message, setMessage] = useState("");

  const isProcessing =
    status === "approving" || status === "approved" || status === "sending";
  const isDone = status === "success";

  const handleSend = async () => {
    if (!recipient || !amount) return;
    await onSend({
      recipient: recipient as `0x${string}`,
      amountCUSD: amount,
      message: message.slice(0, 280),
    });
  };

  const statusLabel = {
    idle: null,
    approving: "Approving cUSD spend…",
    approved: "Approval confirmed ✓",
    sending: "Sending tip…",
    success: null,
    error: null,
  }[status];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={isDone || !isProcessing ? onClose : undefined}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl p-6 safe-bottom shadow-2xl">
        {/* Handle */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-6" />

        {isDone ? (
          /* ── Success state ───────────────────────────────────────────────── */
          <div className="text-center py-6">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-xl font-bold mb-2">Tip sent!</h2>
            <p className="text-gray-500 text-sm mb-6">
              {amount} USDm on its way to the community.
            </p>
            {txHash && (
              <a
                href={`https://celoscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#35D07F] underline"
              >
                View on CeloScan ↗
              </a>
            )}
            <button
              onClick={onClose}
              className="mt-6 w-full py-3 bg-[#35D07F] text-white rounded-2xl font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          /* ── Send form ───────────────────────────────────────────────────── */
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Send a Tip 💸</h2>
              <span className="text-sm text-gray-500">Balance: {usdmBalance} USDm</span>
            </div>

            {/* Recipient */}
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Recipient address
            </label>
            <input
              type="text"
              placeholder="0x…"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono mb-4 focus:outline-none focus:ring-2 focus:ring-[#35D07F]"
              disabled={isProcessing}
            />

            {/* Amount presets */}
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
              Amount (USDm)
            </label>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {TIP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(preset)}
                  disabled={isProcessing}
                  className={`py-2 rounded-xl text-sm font-semibold transition-all ${
                    amount === preset
                      ? "bg-[#35D07F] text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  ${preset}
                </button>
              ))}
            </div>

            {/* Custom amount */}
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Custom amount…"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-[#35D07F]"
              disabled={isProcessing}
            />

            {/* Message */}
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Shoutout message (optional)
            </label>
            <textarea
              placeholder="Great work on the demo! 🔥"
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none mb-1 focus:outline-none focus:ring-2 focus:ring-[#35D07F]"
              disabled={isProcessing}
            />
            <p className="text-xs text-gray-400 text-right mb-5">
              {message.length}/280
            </p>

            {/* Status */}
            {statusLabel && (
              <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
                <div className="w-4 h-4 border-2 border-[#35D07F] border-t-transparent rounded-full animate-spin" />
                {statusLabel}
              </div>
            )}

            {/* Error */}
            {errorMessage && (
              <p className="text-red-500 text-sm mb-4">{errorMessage}</p>
            )}

            {/* Send button */}
            <button
              onClick={handleSend}
              disabled={isProcessing || !recipient || !amount}
              className="w-full py-4 bg-[#35D07F] text-white rounded-2xl font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-transform"
            >
              {isProcessing ? "Processing…" : `Send ${amount} USDm`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
