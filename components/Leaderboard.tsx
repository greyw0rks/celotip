"use client";

import { formatUnits } from "viem";
import { TipRecord } from "@/hooks/useTipping";

function shortAddress(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

function timeAgo(timestamp: bigint): string {
  const diff = Date.now() / 1000 - Number(timestamp);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface LeaderboardProps {
  tips: TipRecord[];
  currentAddress?: string;
}

export function Leaderboard({ tips, currentAddress }: LeaderboardProps) {
  // ── Build leaderboard from tip records ──────────────────────────────────────
  const sent = new Map<string, bigint>();
  const received = new Map<string, bigint>();

  for (const t of tips) {
    sent.set(t.from, (sent.get(t.from) ?? BigInt(0)) + t.amount);
    received.set(t.to, (received.get(t.to) ?? BigInt(0)) + t.amount);
  }

  const topSenders = [...sent.entries()]
    .sort(([, a], [, b]) => (b > a ? 1 : -1))
    .slice(0, 5);

  const topReceivers = [...received.entries()]
    .sort(([, a], [, b]) => (b > a ? 1 : -1))
    .slice(0, 5);

  const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];

  return (
    <div className="space-y-6">
      {/* ── Recent Feed ──────────────────────────────────────────────────────── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Recent Tips
        </h2>
        {tips.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <p className="text-3xl mb-2">💸</p>
            <p className="text-sm">No tips yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tips.slice(0, 10).map((t, i) => (
              <div
                key={i}
                className={`bg-white rounded-2xl p-4 shadow-sm border ${
                  t.from.toLowerCase() === currentAddress?.toLowerCase() ||
                  t.to.toLowerCase() === currentAddress?.toLowerCase()
                    ? "border-[#35D07F]/40"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-mono font-medium text-[#6C4FA3]">
                        {shortAddress(t.from)}
                      </span>
                      <span className="text-gray-400 mx-1">→</span>
                      <span className="font-mono font-medium text-[#35D07F]">
                        {shortAddress(t.to)}
                      </span>
                    </p>
                    {t.message && (
                      <p className="text-sm text-gray-600 mt-1 truncate">
                        &ldquo;{t.message}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-sm text-[#FBCC5C] bg-[#FBCC5C]/10 px-2 py-0.5 rounded-lg">
                      +{parseFloat(formatUnits(t.amount, 18)).toFixed(2)} USDm
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {timeAgo(t.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Top Senders ──────────────────────────────────────────────────────── */}
      {topSenders.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Top Tippers 🏆
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
            {topSenders.map(([addr, total], i) => (
              <div key={addr} className="flex items-center gap-3 px-4 py-3">
                <span className="text-lg">{medals[i]}</span>
                <span className="font-mono text-sm text-gray-700 flex-1">
                  {addr.toLowerCase() === currentAddress?.toLowerCase()
                    ? "You"
                    : shortAddress(addr)}
                </span>
                <span className="font-semibold text-sm text-[#6C4FA3]">
                  {parseFloat(formatUnits(total, 18)).toFixed(2)} USDm
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Top Receivers ────────────────────────────────────────────────────── */}
      {topReceivers.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Most Tipped 💚
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
            {topReceivers.map(([addr, total], i) => (
              <div key={addr} className="flex items-center gap-3 px-4 py-3">
                <span className="text-lg">{medals[i]}</span>
                <span className="font-mono text-sm text-gray-700 flex-1">
                  {addr.toLowerCase() === currentAddress?.toLowerCase()
                    ? "You"
                    : shortAddress(addr)}
                </span>
                <span className="font-semibold text-sm text-[#35D07F]">
                  {parseFloat(formatUnits(total, 18)).toFixed(2)} cUSD
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
