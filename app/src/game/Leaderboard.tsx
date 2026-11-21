/**
 * On-chain leaderboard: rank, wallet address (truncated), score. The
 * connected player's row is highlighted. Entries come straight from the
 * OneRunLeaderboard contract (getDayScores / getAllTimeScores), sorted
 * client-side. The contract stores scores only — there is no
 * escaped/fell badge on-chain.
 */
import type { Address } from 'viem';
import { explorerAddressUrl, shortAddress, type BoardEntry } from '../lib/chain';

type Props = {
  entries: BoardEntry[];
  /** Connected wallet, or null. */
  wallet: Address | null;
  limit?: number;
};

const RANK_COLORS = ['#f5b942', '#d7dde3', '#d97b2f'];

export function Leaderboard({ entries, wallet, limit }: Props) {
  const shown = limit !== undefined ? entries.slice(0, limit) : entries;
  if (shown.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-[#c9b18c]">
        No runs yet today — be the first into the dungeon.
      </p>
    );
  }
  return (
    <ol className="w-full divide-y divide-[#3a2b1c]">
      {shown.map((entry) => {
        const isYou = wallet !== null && entry.address.toLowerCase() === wallet.toLowerCase();
        const rankColor = RANK_COLORS[entry.rank - 1] ?? '#c9b18c';
        return (
          <li
            key={entry.address}
            className={`flex items-center gap-3 px-2 py-2 ${
              isYou ? 'rounded-lg bg-[#3a2b1c]' : ''
            }`}
          >
            <span
              className="w-6 shrink-0 text-center text-sm font-extrabold tabular-nums"
              style={{ color: rankColor }}
            >
              {entry.rank}
            </span>
            <a
              href={explorerAddressUrl(entry.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate font-mono text-sm font-semibold text-[#f4e3c8] hover:text-[#f5b942]"
            >
              {shortAddress(entry.address)}
              {isYou && <span className="ml-1.5 font-sans text-[#f5b942]">(you)</span>}
            </a>
            <span className="w-14 shrink-0 text-right text-sm font-extrabold text-[#f4e3c8] tabular-nums">
              {entry.score}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
