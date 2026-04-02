import { celo } from "viem/chains";

// ── Celo Mainnet token addresses ──────────────────────────────────────────────
// USDm (formerly cUSD) — the primary stablecoin supported by MiniPay
export const USDM_ADDRESS = "0x765DE816845861e75A25fCA122bb6898B8B1282a" as const;

// Legacy alias kept for any tooling that still uses the old name
export const CUSD_ADDRESS = USDM_ADDRESS;

// ── Deploy your CeloTip contract and paste the address here ──────────────────
export const CELOTIP_ADDRESS = "0x2b6e72f471a682cd9fd86ea75ca340f7c955ac07" as const; // TODO: replace after deploy

// ── Chain config ──────────────────────────────────────────────────────────────
export const CELO_CHAIN = celo;
export const CELO_CHAIN_ID = celo.id; // 42220

// ── cUSD ERC-20 ABI (minimal) ─────────────────────────────────────────────────
export const ERC20_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

// ── CeloTip contract ABI ──────────────────────────────────────────────────────
export const CELOTIP_ABI = [
  {
    name: "tip",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "recipient", type: "address" },
      { name: "amount", type: "uint256" },
      { name: "message", type: "string" },
    ],
    outputs: [],
  },
  {
    name: "totalSent",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "totalReceived",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getRecentTips",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "from", type: "address" },
          { name: "to", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "message", type: "string" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    name: "TipSent",
    type: "event",
    inputs: [
      { name: "from", type: "address", indexed: true },
      { name: "to", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
      { name: "message", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;

// ── Tip preset amounts (in cUSD) ──────────────────────────────────────────────
export const TIP_PRESETS = [0.5, 1, 2, 5] as const;
