import { useCallback, useEffect, useState } from 'react';
import type { Address } from 'viem';
import { generateDailyDungeon } from './shared/dungeon';
import { modifierForDay, modifierForTomorrow } from './shared/modifiers';
import { dayNumber } from './shared/seed';
import { createGame, tryMove, lanternBlast, waitTurn, type GameState } from './game/engine';
import { DungeonCanvas } from './game/DungeonCanvas';
import { DPad } from './game/DPad';
import { Hud } from './game/Hud';
import { Leaderboard } from './game/Leaderboard';
import { ResultCard, type BadgeState, type OnChainSubmit } from './game/ResultCard';
import {
  CHAIN,
  LEADERBOARD_ABI,
  LEADERBOARD_ADDRESS,
  STREAK_BADGE_ABI,
  STREAK_BADGE_ADDRESS,
  createReadClient,
  createWriteClient,
  currentDayNumber,
  dayKeyForDay,
  explorerAddressUrl,
  hasInjectedWallet,
  isContractConfigured,
  randomSalt,
  scoreCommitment,
  shortAddress,
  toSortedEntries,
  type BoardEntry,
} from './lib/chain';

type Screen = 'loading' | 'start' | 'playing' | 'result';
type BoardTab = 'today' | 'alltime';

const IDLE_SUBMIT: OnChainSubmit = {
  status: 'idle',
  rank: null,
  streak: null,
  isNewBest: null,
  totalPlayers: null,
  behindLeader: null,
  behindNext: null,
  error: null,
  txHash: null,
};

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_resolve, reject) =>
      window.setTimeout(() => reject(new Error(`${label} timed out`)), ms)
    ),
  ]);
}

function friendlyError(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message;
    if (/user rejected/i.test(message)) return 'Transaction rejected in your wallet.';
    if (/insufficient funds/i.test(message)) {
      return 'Not enough Sepolia ETH for gas — get some from a testnet faucet.';
    }
    if (/no matching commit/i.test(message)) return 'No matching commit found — submit again.';
    if (/already revealed/i.test(message)) return 'This score was already revealed.';
    if (/day not submittable/i.test(message)) {
      return 'Too late to submit this run — the day rolled over.';
    }
    if (/score above cap/i.test(message)) return 'Score is above the on-chain cap.';
    return message.length > 160 ? `${message.slice(0, 157)}…` : message;
  }
  return 'Something went wrong.';
}

export const App = () => {
  const [screen, setScreen] = useState<Screen>('loading');
  const [offline, setOffline] = useState(false);
  const [seedVerified, setSeedVerified] = useState<boolean | null>(null);
  const [entries, setEntries] = useState<BoardEntry[]>([]);
  const [allTime, setAllTime] = useState<BoardEntry[]>([]);
  const [boardTab, setBoardTab] = useState<BoardTab>('today');
  const [totalPlayers, setTotalPlayers] = useState(0);

  const [wallet, setWallet] = useState<Address | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [myStreak, setMyStreak] = useState(0);
  const [myBestToday, setMyBestToday] = useState<number | null>(null);
  const [myRankToday, setMyRankToday] = useState<number | null>(null);
  const [badge, setBadge] = useState<{ eligible: boolean; claimed: boolean; claiming: boolean }>({
    eligible: false,
    claimed: false,
    claiming: false,
  });

  const [game, setGame] = useState<GameState | null>(null);
  const [submit, setSubmit] = useState<OnChainSubmit>(IDLE_SUBMIT);

  // The client always knows today's dungeon: the seed is just the UTC date.
  // The contract only adds the leaderboard, streaks and seed verification.
  const day = currentDayNumber();
  const date = dayKeyForDay(day);
  const dayNum = dayNumber(date);
  const modifier = modifierForDay(date);
  const tomorrow = modifierForTomorrow(date);

  const loadChain = useCallback(async (address: Address | null) => {
    if (!isContractConfigured) {
      setOffline(true);
      return;
    }
    const client = createReadClient();
    const today = currentDayNumber();
    const [verified, dayScores, allTimeScores] = await withTimeout(
      Promise.all([
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'isSeedVerified',
          args: [today],
        }),
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'getDayScores',
          args: [today],
        }),
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'getAllTimeScores',
        }),
      ]),
      10_000,
      'Leaderboard read'
    );
    setSeedVerified(verified);
    const todayEntries = toSortedEntries(dayScores[0], dayScores[1]);
    setEntries(todayEntries);
    setTotalPlayers(todayEntries.length);
    setAllTime(toSortedEntries(allTimeScores[0], allTimeScores[1]));
    if (address) {
      const [stats, bestToday, claimed] = await Promise.all([
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'getPlayerStats',
          args: [address],
        }),
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'bestScore',
          args: [today, address],
        }),
        client.readContract({
          address: STREAK_BADGE_ADDRESS,
          abi: STREAK_BADGE_ABI,
          functionName: 'hasClaimed',
          args: [address],
        }),
      ]);
      setMyStreak(stats[0]);
      setMyBestToday(bestToday > 0 ? bestToday : null);
      const mine = todayEntries.find(
        (e) => e.address.toLowerCase() === address.toLowerCase()
      );
      setMyRankToday(mine ? mine.rank : null);
      setBadge({
        eligible: stats[0] >= 7 && !claimed,
        claimed,
        claiming: false,
      });
    }
  }, []);

  // Initial load. If the RPC is unreachable (or the contracts are not
  // deployed yet), fall back to offline practice mode: fully playable,
  // no submission.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await loadChain(null);
        if (!cancelled) setScreen('start');
      } catch {
        if (cancelled) return;
        setOffline(true);
        setScreen('start');
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [loadChain]);

  // Follow wallet account changes (MetaMask etc.).
  useEffect(() => {
    if (!hasInjectedWallet()) return;
    const ethereum = (
      window as unknown as {
        ethereum?: {
          on?: (event: string, handler: (accounts: string[]) => void) => void;
          removeListener?: (event: string, handler: (accounts: string[]) => void) => void;
        };
      }
    ).ethereum;
    if (!ethereum?.on) return;
    const handler = (accounts: string[]) => {
      const next = accounts[0] as Address | undefined;
      setWallet(next ?? null);
      if (next) void loadChain(next).catch(() => undefined);
    };
    ethereum.on('accountsChanged', handler);
    return () => {
      ethereum.removeListener?.('accountsChanged', handler);
    };
  }, [loadChain]);

  const handleConnect = useCallback(async () => {
    setConnecting(true);
    setConnectError(null);
    try {
      const write = createWriteClient();
      const [address] = await write.requestAddresses();
      if (!address) throw new Error('No account selected.');
      setWallet(address);
      try {
        await write.switchChain({ id: CHAIN.id });
      } catch {
        // The user may decline the network switch; the submit flow will
        // surface a clear error if the wallet stays on the wrong chain.
      }
      await loadChain(address).catch(() => undefined);
    } catch (error) {
      setConnectError(friendlyError(error));
    } finally {
      setConnecting(false);
    }
  }, [loadChain]);

  const startRun = useCallback(() => {
    setSubmit(IDLE_SUBMIT);
    setGame(createGame(generateDailyDungeon(date), modifier));
    setScreen('playing');
  }, [date, modifier]);

  const handleMove = useCallback((dx: number, dy: number) => {
    setGame((g) => (g ? tryMove(g, dx, dy) : g));
  }, []);
  const handleWait = useCallback(() => {
    setGame((g) => (g ? waitTurn(g) : g));
  }, []);
  const handleBlast = useCallback(() => {
    setGame((g) => (g ? lanternBlast(g) : g));
  }, []);

  // When the run ends, show the result card after a short beat so the
  // final board is visible. Submission is a deliberate user action
  // (two wallet transactions), never automatic.
  useEffect(() => {
    if (!game || game.phase === 'playing' || screen !== 'playing') return;
    const timer = window.setTimeout(() => setScreen('result'), 900);
    return () => window.clearTimeout(timer);
  }, [game, screen]);

  const handleSubmit = useCallback(async () => {
    if (!game || !wallet || offline) return;
    setSubmit((s) => ({ ...s, status: 'committing', error: null }));
    try {
      const write = createWriteClient();
      const read = createReadClient();
      try {
        await write.switchChain({ id: CHAIN.id });
      } catch {
        // Continue — the transaction will fail clearly if needed.
      }
      const submitDay = currentDayNumber();
      const salt = randomSalt();
      const commitment = scoreCommitment(wallet, submitDay, game.score, salt);
      const commitHash = await write.writeContract({
        account: wallet,
        address: LEADERBOARD_ADDRESS,
        abi: LEADERBOARD_ABI,
        functionName: 'commitScore',
        args: [commitment],
      });
      await read.waitForTransactionReceipt({ hash: commitHash });
      setSubmit((s) => ({ ...s, status: 'revealing' }));
      const revealHash = await write.writeContract({
        account: wallet,
        address: LEADERBOARD_ADDRESS,
        abi: LEADERBOARD_ABI,
        functionName: 'revealScore',
        args: [submitDay, game.score, salt],
      });
      await read.waitForTransactionReceipt({ hash: revealHash });
      // Refresh the board + stats and compute the rank.
      await loadChain(wallet);
      const client = createReadClient();
      const [dayScores, stats, bestToday] = await Promise.all([
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'getDayScores',
          args: [submitDay],
        }),
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'getPlayerStats',
          args: [wallet],
        }),
        client.readContract({
          address: LEADERBOARD_ADDRESS,
          abi: LEADERBOARD_ABI,
          functionName: 'bestScore',
          args: [submitDay, wallet],
        }),
      ]);
      const board = toSortedEntries(dayScores[0], dayScores[1]);
      const mine = board.find((e) => e.address.toLowerCase() === wallet.toLowerCase());
      const leader = board[0];
      const above = mine ? board.find((e) => e.rank === mine.rank - 1) : undefined;
      setSubmit({
        status: 'done',
        rank: mine ? mine.rank : null,
        streak: stats[0],
        isNewBest: bestToday === game.score,
        totalPlayers: board.length,
        behindLeader:
          mine && leader && leader.address !== wallet ? leader.score - mine.score : null,
        behindNext: mine && above ? above.score - mine.score : null,
        error: null,
        txHash: revealHash,
      });
    } catch (error) {
      setSubmit((s) => ({ ...s, status: 'error', error: friendlyError(error) }));
    }
  }, [game, wallet, offline, loadChain]);

  const handleClaimBadge = useCallback(async () => {
    if (!wallet) return;
    setBadge((b) => ({ ...b, claiming: true }));
    try {
      const write = createWriteClient();
      const read = createReadClient();
      const hash = await write.writeContract({
        account: wallet,
        address: STREAK_BADGE_ADDRESS,
        abi: STREAK_BADGE_ABI,
        functionName: 'claim',
      });
      await read.waitForTransactionReceipt({ hash });
      setBadge((b) => ({ ...b, claiming: false, eligible: false, claimed: true }));
    } catch {
      setBadge((b) => ({ ...b, claiming: false }));
    }
  }, [wallet]);

  const lastEvent =
    game && game.events.length > 0
      ? (game.events[game.events.length - 1]?.text ?? '')
      : 'Reach the golden stairs. One life — make it count.';

  const shareText = game
    ? `One Run — Day ${dayNum}: I ${game.phase === 'won' ? 'escaped the dungeon' : 'fell in the dungeon'} with ${game.score} pts${submit.rank ? ` (#${submit.rank} today)` : ''}.${submit.streak && submit.streak > 1 ? ` ${submit.streak}-day streak.` : ''} One dungeon a day, on Arbitrum Sepolia.`
    : '';

  const badgeState: BadgeState | null = wallet
    ? { eligible: badge.eligible, claimed: badge.claimed, claiming: badge.claiming, onClaim: handleClaimBadge }
    : null;

  const shell = 'min-h-screen bg-[#17120e] text-[#f4e3c8]';
  const wrap = 'mx-auto w-full max-w-[520px] px-4';

  if (screen === 'loading') {
    return (
      <div className={`${shell} flex items-center justify-center`}>
        <p className="animate-pulse text-sm font-semibold tracking-widest text-[#c9b18c]">
          LIGHTING THE LANTERN…
        </p>
      </div>
    );
  }

  if (screen === 'start') {
    return (
      <div className={shell}>
        <div className={`${wrap} py-6`}>
          <div className="text-center">
            <div className="text-[11px] font-bold tracking-[0.3em] text-[#f5b942]">
              DAY {dayNum}
            </div>
            <h1 className="mt-1 text-4xl font-extrabold tracking-tight">ONE RUN</h1>
            <p className="mt-1 text-sm text-[#c9b18c]">
              One dungeon. One life. One run a day — on Arbitrum.
            </p>
          </div>

          {/* Seed verification: the day's dungeon was fixed on-chain
              before the day started. */}
          {!offline && seedVerified !== null && (
            <div className="mt-4 rounded-xl border border-[#3a2b1c] bg-[#241b13] px-4 py-2.5 text-center">
              {seedVerified ? (
                <p className="text-xs font-semibold text-[#a8dba0]">
                  Today&apos;s dungeon seed is verified on-chain — the same dungeon for
                  everyone, fixed before the day began.{' '}
                  <a
                    href={explorerAddressUrl(LEADERBOARD_ADDRESS)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#f5b942] underline"
                  >
                    View contract
                  </a>
                </p>
              ) : (
                <p className="text-xs font-semibold text-[#c9b18c]">
                  Today&apos;s seed is not committed on-chain yet — the dungeon is still the
                  same for everyone, derived from the date.
                </p>
              )}
            </div>
          )}

          <div className="mt-4 rounded-xl border border-[#3a2b1c] bg-[#241b13] px-4 py-3">
            <div className="text-[11px] font-semibold tracking-widest text-[#c9b18c]">
              TODAY&apos;S TWIST
            </div>
            <div className="mt-1 text-lg font-extrabold text-[#f5b942]">{modifier.name}</div>
            <p className="mt-0.5 text-sm text-[#c9b18c]">{modifier.description}</p>
          </div>

          {/* Wallet + streak */}
          <div className="mt-4 rounded-xl bg-[#241b13] px-4 py-3">
            {wallet ? (
              <div className="text-center">
                <a
                  href={explorerAddressUrl(wallet)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm font-bold text-[#f5b942] hover:underline"
                >
                  {shortAddress(wallet)}
                </a>
                <p className="mt-1 text-sm text-[#c9b18c]">
                  {myStreak > 0 ? (
                    <>
                      <span className="font-extrabold text-[#f4e3c8]">{myStreak}-day streak.</span>{' '}
                      Play today to keep it alive.
                    </>
                  ) : (
                    'No streak yet — today is day 1.'
                  )}
                </p>
                {myBestToday !== null && (
                  <p className="mt-1 text-sm text-[#c9b18c]">
                    Your best today:{' '}
                    <span className="font-extrabold text-[#f4e3c8]">{myBestToday} pts</span>
                    {myRankToday !== null && ` (#${myRankToday})`} — replay to beat it; only
                    your best score counts.
                  </p>
                )}
                {badge.eligible && (
                  <p className="mt-1 text-sm font-bold text-[#f5b942]">
                    7-day streak — your soulbound badge is ready to claim after your run.
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center">
                <button
                  type="button"
                  className="w-full rounded-xl bg-[#3a2b1c] py-2.5 text-sm font-extrabold text-[#f4e3c8] shadow-[0_2px_0_#17120e] transition active:translate-y-px disabled:opacity-60 disabled:pointer-events-none"
                  disabled={connecting || offline}
                  onClick={() => void handleConnect()}
                >
                  {connecting ? 'Connecting…' : 'Connect wallet (Arbitrum Sepolia)'}
                </button>
                <p className="mt-2 text-xs text-[#8a7355]">
                  {offline
                    ? 'The leaderboard is unavailable right now — you can still play.'
                    : 'Connect to submit scores, build a streak, and claim badges. Playing works without a wallet too.'}
                </p>
                {connectError && (
                  <p className="mt-1 text-xs text-[#e8a0a0]">{connectError}</p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 rounded-xl bg-[#241b13] px-4 py-3 text-sm leading-relaxed text-[#f4e3c8]">
            <p>
              <span className="font-bold text-[#f5b942]">Move</span> with arrows, WASD,
              swipe, or tap a tile.
            </p>
            <p className="mt-1">
              <span className="font-bold text-[#f5b942]">Bump</span> enemies to fight.
              Grab coins, hearts, and the sword.
            </p>
            <p className="mt-1">
              <span className="font-bold text-[#f5b942]">Escape</span> down the golden
              stairs. One life — death ends the run.
            </p>
          </div>

          {offline && (
            <p className="mt-3 rounded-xl bg-[#241b13] px-4 py-2 text-center text-xs text-[#c9b18c]">
              Practice mode — the on-chain leaderboard is unavailable.
            </p>
          )}

          <button
            type="button"
            className="mt-4 w-full rounded-xl bg-[#f5b942] py-3.5 text-lg font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px"
            onClick={startRun}
          >
            Enter the dungeon
          </button>

          <div className="mt-5">
            <div className="mb-1 flex items-baseline justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  className={`text-sm font-extrabold tracking-widest ${
                    boardTab === 'today' ? 'text-[#f5b942]' : 'text-[#8a7355]'
                  }`}
                  onClick={() => setBoardTab('today')}
                >
                  TODAY&apos;S BOARD
                </button>
                <button
                  type="button"
                  className={`text-sm font-extrabold tracking-widest ${
                    boardTab === 'alltime' ? 'text-[#f5b942]' : 'text-[#8a7355]'
                  }`}
                  onClick={() => setBoardTab('alltime')}
                >
                  ALL-TIME
                </button>
              </div>
              {boardTab === 'today' && totalPlayers > 0 && (
                <span className="text-xs font-semibold text-[#c9b18c]">
                  {totalPlayers} {totalPlayers === 1 ? 'player' : 'players'}
                </span>
              )}
            </div>
            <Leaderboard
              entries={boardTab === 'today' ? entries : allTime}
              wallet={wallet}
              limit={5}
            />
          </div>

          <div className="mt-4 rounded-xl border border-[#3a2b1c] bg-[#241b13] px-4 py-3 text-center">
            <div className="text-[11px] font-semibold tracking-widest text-[#c9b18c]">
              TOMORROW&apos;S TWIST
            </div>
            <div className="mt-1 text-base font-extrabold text-[#f5b942]">{tomorrow.name}</div>
            <p className="mt-0.5 text-sm text-[#c9b18c]">{tomorrow.description}</p>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'playing' && game) {
    const playing = game.phase === 'playing';
    return (
      <div className={shell}>
        <div className={`${wrap} py-4`}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.25em] text-[#f5b942]">
              DAY {dayNum}
            </span>
            <span className="rounded-full bg-[#241b13] px-2.5 py-1 text-[11px] font-bold text-[#c9b18c]">
              {modifier.name}
            </span>
          </div>
          <Hud state={game} />
          <div className="mt-3">
            <DungeonCanvas
              state={game}
              interactive={playing}
              onMove={handleMove}
              onWait={handleWait}
              onBlast={handleBlast}
            />
          </div>
          <p className="mt-2 min-h-[1.25rem] text-center text-sm text-[#c9b18c]">{lastEvent}</p>
          <div className="mt-3 flex items-start justify-center gap-4">
            <DPad onMove={handleMove} onWait={handleWait} disabled={!playing} />
            <div className="flex w-[120px] flex-col gap-2 pt-1">
              <button
                type="button"
                className="rounded-xl bg-[#f5b942] px-3 py-3 text-sm font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px disabled:opacity-40 disabled:pointer-events-none"
                disabled={!playing || game.player.blasts <= 0}
                onClick={handleBlast}
              >
                Lantern Blast
                <span className="block text-[11px] font-bold opacity-80">
                  {game.player.blasts > 0
                    ? `${game.player.blasts} left · hits all adjacent`
                    : 'none left'}
                </span>
              </button>
              <p className="text-center text-[11px] leading-snug text-[#8a7355]">
                Cracked walls hide secrets. Listen for the glint.
              </p>
            </div>
          </div>
          <p className="mt-3 hidden text-center text-[11px] text-[#8a7355] sm:block">
            Arrows / WASD move · Space waits · F blasts
          </p>
        </div>
      </div>
    );
  }

  // Result screen.
  if (screen === 'result' && game) {
    return (
      <div className={shell}>
        <div className={`${wrap} py-6`}>
          <ResultCard
            state={game}
            submit={submit}
            onSubmit={() => void handleSubmit()}
            walletConnected={wallet !== null}
            connecting={connecting}
            onConnect={() => void handleConnect()}
            tomorrow={tomorrow}
            shareText={shareText}
            offline={offline}
            badge={badgeState}
          />
          <div className="mt-6">
            <h2 className="mb-1 text-sm font-extrabold tracking-widest text-[#c9b18c]">
              TODAY&apos;S BOARD
            </h2>
            <Leaderboard entries={entries} wallet={wallet} />
          </div>
          <button
            type="button"
            className="mt-6 w-full rounded-xl bg-[#3a2b1c] py-3 text-base font-bold text-[#f4e3c8] shadow-[0_2px_0_#17120e] transition active:translate-y-px"
            onClick={startRun}
          >
            Play again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${shell} flex items-center justify-center`}>
      <p className="text-sm font-semibold text-[#c9b18c]">Something went wrong — reload to try again.</p>
    </div>
  );
};
