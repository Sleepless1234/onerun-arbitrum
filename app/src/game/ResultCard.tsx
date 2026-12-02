/**
 * The end-of-run result card: score breakdown, on-chain submission
 * (commit → reveal), rank and leaderboard gaps, streak status,
 * near-miss lines, tomorrow's teaser, and share actions. This is the
 * hook that pulls players back tomorrow.
 */
import { useState } from 'react';
import type { Hex } from 'viem';
import type { DailyModifier } from '../shared/modifiers';
import { explorerTxUrl } from '../lib/chain';
import { distanceToExit, distanceToSecret, type GameState } from './engine';
import { safeShare } from '../lib/effects';

export type OnChainSubmit = {
  status: 'idle' | 'committing' | 'revealing' | 'done' | 'error';
  rank: number | null;
  streak: number | null;
  isNewBest: boolean | null;
  totalPlayers: number | null;
  behindLeader: number | null;
  behindNext: number | null;
  error: string | null;
  txHash: Hex | null;
};

export type BadgeState = {
  /** Streak >= 7 and no badge claimed yet. */
  eligible: boolean;
  claimed: boolean;
  claiming: boolean;
  onClaim: () => void;
};

type Props = {
  state: GameState;
  submit: OnChainSubmit;
  onSubmit: () => void;
  walletConnected: boolean;
  /** False when this browser has no injected wallet (e.g. Telegram). */
  walletAvailable: boolean;
  connecting: boolean;
  onConnect: () => void;
  tomorrow: DailyModifier;
  shareText: string;
  /** True when the contract is unreachable or not deployed yet. */
  offline: boolean;
  badge: BadgeState | null;
};

export function ResultCard({
  state,
  submit,
  onSubmit,
  walletConnected,
  walletAvailable,
  connecting,
  onConnect,
  tomorrow,
  shareText,
  offline,
  badge,
}: Props) {
  const won = state.phase === 'won';
  const { breakdown } = state;
  const [shareNote, setShareNote] = useState('');

  const rows: { label: string; value: number }[] = [
    { label: 'Monsters slain', value: breakdown.kills },
    { label: 'Coins', value: breakdown.coins },
    { label: 'Combo bonus', value: breakdown.combo },
    { label: 'Escape bonus', value: breakdown.escape },
    { label: 'Health bonus', value: breakdown.hp },
    { label: 'Speed bonus', value: breakdown.turns },
  ].filter((row) => row.value !== 0);

  const stepsFromExit = won ? null : distanceToExit(state);
  const secretDist = state.secretRevealed ? null : distanceToSecret(state);
  const hasSecret = state.dungeon.secret !== null;

  const busy = submit.status === 'committing' || submit.status === 'revealing';

  const handleShare = async () => {
    const result = await safeShare(shareText);
    setShareNote(
      result === 'shared'
        ? ''
        : result === 'copied'
          ? 'Result copied to clipboard.'
          : 'Could not share this result.'
    );
  };

  return (
    <div className="w-full">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold text-[#f4e3c8]">
          {won ? 'You escaped the dungeon!' : 'The dungeon wins today.'}
        </h2>
        {!won && state.diedTo && (
          <p className="mt-1 text-sm text-[#c9b18c]">Slain by a {state.diedTo.toLowerCase()}.</p>
        )}
        <div className="mt-3 text-[11px] font-semibold tracking-widest text-[#c9b18c]">
          FINAL SCORE
        </div>
        <div className="text-5xl font-extrabold text-[#f5b942] tabular-nums">{state.score}</div>
      </div>

      <div className="mt-4 rounded-xl bg-[#241b13] px-4 py-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between py-1 text-sm text-[#f4e3c8]"
          >
            <span>{row.label}</span>
            <span className="font-bold tabular-nums">+{row.value}</span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-[#3a2b1c] pt-2 text-sm font-bold text-[#f4e3c8]">
          <span>Turns</span>
          <span className="tabular-nums">{state.turns}</span>
        </div>
        {state.maxCombo >= 2 && (
          <div className="flex items-center justify-between pt-1 text-sm text-[#f4e3c8]">
            <span>Best combo</span>
            <span className="font-bold">×{state.maxCombo}</span>
          </div>
        )}
      </div>

      {/* On-chain submission status */}
      {!offline && submit.status === 'done' && submit.rank !== null && (
        <div className="mt-3 rounded-xl bg-[#241b13] px-4 py-3 text-center">
          <div className="text-lg font-extrabold text-[#f4e3c8]">
            #{submit.rank}
            {submit.totalPlayers !== null && ` of ${submit.totalPlayers}`} today
          </div>
          {submit.rank === 1 ? (
            <p className="mt-0.5 text-sm text-[#f5b942]">You lead today&apos;s board.</p>
          ) : (
            <p className="mt-0.5 text-sm text-[#c9b18c]">
              {submit.behindLeader !== null && `${submit.behindLeader} pts behind #1`}
              {submit.behindLeader !== null &&
                submit.behindNext !== null &&
                submit.behindNext > 0 &&
                ` · ${submit.behindNext} pts behind the next player`}
            </p>
          )}
          {submit.isNewBest === false && (
            <p className="mt-1 text-sm text-[#c9b18c]">
              Not a new best — your earlier run today still stands.
            </p>
          )}
          {submit.streak !== null && (
            <p className="mt-1.5 text-sm text-[#f4e3c8]">
              {submit.streak > 1 ? (
                <>
                  <span className="font-extrabold text-[#f5b942]">{submit.streak}-day streak.</span>{' '}
                  Come back tomorrow to keep it alive.
                </>
              ) : (
                <>
                  <span className="font-extrabold text-[#f5b942]">Streak started — day 1.</span>{' '}
                  Come back tomorrow to keep it alive.
                </>
              )}
            </p>
          )}
          {submit.txHash && (
            <a
              href={explorerTxUrl(submit.txHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-[#f5b942] underline"
            >
              View on Arbiscan
            </a>
          )}
        </div>
      )}

      {!offline && submit.status === 'error' && (
        <p className="mt-3 rounded-xl bg-[#241b13] px-4 py-3 text-center text-sm text-[#e8a0a0]">
          {submit.error ?? 'The on-chain submission failed. You can try again.'}
        </p>
      )}

      {!offline && submit.status !== 'done' && (
        <div className="mt-3">
          {walletConnected ? (
            <button
              type="button"
              className="w-full rounded-xl bg-[#f5b942] py-3 text-base font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px disabled:opacity-60 disabled:pointer-events-none"
              disabled={busy}
              onClick={onSubmit}
            >
              {submit.status === 'committing'
                ? 'Step 1 of 2: committing…'
                : submit.status === 'revealing'
                  ? 'Step 2 of 2: revealing…'
                  : 'Submit score on-chain'}
            </button>
          ) : walletAvailable ? (
            <button
              type="button"
              className="w-full rounded-xl bg-[#f5b942] py-3 text-base font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px disabled:opacity-60 disabled:pointer-events-none"
              disabled={connecting}
              onClick={onConnect}
            >
              {connecting ? 'Connecting wallet…' : 'Connect wallet to submit your score'}
            </button>
          ) : (
            <p className="rounded-xl bg-[#241b13] px-4 py-3 text-center text-sm text-[#c9b18c]">
              This run lives on this device. Open One Run in a wallet browser to put scores
              on-chain — your wardrobe and season progress travel with you here.
            </p>
          )}
          <p className="mt-2 text-center text-xs text-[#8a7355]">
            Two small transactions on Arbitrum Sepolia: a commit, then a reveal. Only your
            best score each day is kept.
          </p>
        </div>
      )}

      {badge && badge.eligible && (
        <div className="mt-3 rounded-xl border border-[#f5b942] bg-[#241b13] px-4 py-3 text-center">
          <div className="text-sm font-extrabold text-[#f5b942]">7-day streak — badge unlocked!</div>
          <p className="mt-0.5 text-sm text-[#c9b18c]">
            Claim your soulbound Streak Badge. It can never be transferred.
          </p>
          <button
            type="button"
            className="mt-2 w-full rounded-xl bg-[#3a2b1c] py-2.5 text-sm font-extrabold text-[#f4e3c8] shadow-[0_2px_0_#17120e] transition active:translate-y-px disabled:opacity-60 disabled:pointer-events-none"
            disabled={badge.claiming}
            onClick={badge.onClaim}
          >
            {badge.claiming ? 'Claiming…' : 'Claim Streak Badge'}
          </button>
        </div>
      )}

      {badge && badge.claimed && (
        <p className="mt-3 rounded-xl bg-[#241b13] px-4 py-3 text-center text-sm text-[#c9b18c]">
          Streak Badge claimed — it lives in your wallet, soulbound.
        </p>
      )}

      {offline && (
        <p className="mt-3 rounded-xl bg-[#241b13] px-4 py-3 text-center text-sm text-[#c9b18c]">
          Practice run — the on-chain leaderboard is unavailable right now.
        </p>
      )}

      <div className="mt-3 space-y-1.5 text-center text-sm text-[#c9b18c]">
        {stepsFromExit !== null && (
          <p>
            You fell{' '}
            <span className="font-bold text-[#f4e3c8]">
              {stepsFromExit} step{stepsFromExit === 1 ? '' : 's'}
            </span>{' '}
            from the golden stairs.
          </p>
        )}
        {hasSecret && state.secretRevealed && (
          <p>
            You found the <span className="font-bold text-[#f5b942]">secret room</span>. Well
            explored.
          </p>
        )}
        {hasSecret && !state.secretRevealed && secretDist !== null && (
          <p>
            A secret room hid{' '}
            <span className="font-bold text-[#f4e3c8]">
              {secretDist} step{secretDist === 1 ? '' : 's'}
            </span>{' '}
            away.
          </p>
        )}
        {hasSecret && !state.secretRevealed && secretDist === null && (
          <p>A secret room stayed hidden somewhere in the dark.</p>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-[#3a2b1c] bg-[#241b13] px-4 py-3 text-center">
        <div className="text-[11px] font-semibold tracking-widest text-[#c9b18c]">
          TOMORROW&apos;S TWIST
        </div>
        <div className="mt-1 text-base font-extrabold text-[#f5b942]">{tomorrow.name}</div>
        <p className="mt-0.5 text-sm text-[#c9b18c]">{tomorrow.description}</p>
        <p className="mt-2 text-xs text-[#8a7355]">A fresh dungeon every morning — come back to keep your streak.</p>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          className="w-full rounded-xl bg-[#3a2b1c] py-3 text-base font-bold text-[#f4e3c8] shadow-[0_2px_0_#17120e] transition active:translate-y-px"
          onClick={() => void handleShare()}
        >
          Share my result
        </button>
        {shareNote && <p className="text-center text-xs text-[#c9b18c]">{shareNote}</p>}
      </div>
    </div>
  );
}
