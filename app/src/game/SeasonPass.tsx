/**
 * Season pass panel — Season 1: "Season of Embers".
 *
 * Free track for everyone; premium track for pass holders. On testnet
 * the premium pass is a clearly-labeled mock purchase (no payment, no
 * price). Rewards are cosmetics and titles only — nothing here changes
 * gameplay or scores.
 */
import {
  MAX_TIER,
  SEASON_NAME,
  SEASON_TIERS,
  tierProgress,
  type SeasonReward,
} from '../lib/season';

type Props = {
  xp: number;
  hasPremium: boolean;
  ownedSlugs: ReadonlySet<string>;
  /** Slugs currently being granted (button spinners). */
  granting: ReadonlySet<string>;
  /** Grant the premium pass (testnet mock purchase). */
  onGetPremium: () => void;
  /** Claim a reached reward. */
  onClaim: (reward: SeasonReward) => void;
  /** True while the premium grant transaction is in flight. */
  premiumBusy: boolean;
};

function RewardCell({
  reward,
  reached,
  trackOpen,
  owned,
  granting,
  onClaim,
}: {
  reward: SeasonReward | null;
  reached: boolean;
  trackOpen: boolean;
  owned: boolean;
  granting: boolean;
  onClaim: (reward: SeasonReward) => void;
}) {
  if (!reward) {
    return <span className="text-[11px] text-[#5d4a33]">—</span>;
  }
  if (owned) {
    return (
      <span className="text-[11px] font-bold text-[#a8dba0]">
        {reward.label} ✓
      </span>
    );
  }
  if (reached && trackOpen) {
    return (
      <button
        type="button"
        disabled={granting}
        onClick={() => onClaim(reward)}
        className="rounded-lg bg-[#f5b942] px-2 py-1 text-[11px] font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px disabled:opacity-60"
      >
        {granting ? 'Claiming…' : `Claim ${reward.label}`}
      </button>
    );
  }
  return (
    <span className={`text-[11px] font-semibold ${trackOpen ? 'text-[#c9b18c]' : 'text-[#5d4a33]'}`}>
      {reward.label}
      {!trackOpen && ' 🔒'}
    </span>
  );
}

export function SeasonPass({
  xp,
  hasPremium,
  ownedSlugs,
  granting,
  onGetPremium,
  onClaim,
  premiumBusy,
}: Props) {
  const progress = tierProgress(xp);
  const pct =
    progress.nextTierAt === null
      ? 100
      : Math.min(100, Math.round((progress.intoTier / Math.max(1, progress.tierSpan)) * 100));

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <h2 className="text-sm font-extrabold tracking-widest text-[#c9b18c]">
          SEASON PASS
        </h2>
        <span className="text-[11px] font-semibold text-[#8a7355]">{SEASON_NAME}</span>
      </div>

      <div className="rounded-xl border border-[#3a2b1c] bg-[#241b13] px-4 py-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-extrabold text-[#f4e3c8]">
            Tier {progress.tier} of {MAX_TIER}
          </span>
          <span className="text-xs font-semibold text-[#c9b18c]">
            {xp.toLocaleString()} XP
            {progress.nextTierAt !== null &&
              ` · ${(progress.nextTierAt - xp).toLocaleString()} to tier ${progress.tier + 1}`}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#17120e]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#c99327] to-[#f5b942] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-[#8a7355]">
          Every run earns XP equal to its score. Rewards are cosmetics and titles — never
          power, never points.
        </p>

        {hasPremium ? (
          <p className="mt-2.5 rounded-lg bg-[#2b2114] px-3 py-2 text-center text-xs font-bold text-[#f5b942]">
            Premium track unlocked — every premium reward is yours to claim as you level.
          </p>
        ) : (
          <div className="mt-2.5">
            <button
              type="button"
              disabled={premiumBusy}
              onClick={onGetPremium}
              className="w-full rounded-xl bg-gradient-to-b from-[#f5b942] to-[#c99327] py-2.5 text-sm font-extrabold text-[#17120e] shadow-[0_2px_0_#8a6414] transition active:translate-y-px disabled:opacity-60"
            >
              {premiumBusy ? 'Unlocking…' : 'Unlock premium track'}
            </button>
            <p className="mt-1.5 text-center text-[11px] font-semibold text-[#8a7355]">
              Testnet preview — this unlock is free and no payment is taken.
            </p>
          </div>
        )}

        <div className="mt-3 divide-y divide-[#3a2b1c]">
          {SEASON_TIERS.map((t) => {
            const reached = progress.tier >= t.tier;
            return (
              <div key={t.tier} className="flex items-center gap-2 py-1.5">
                <span
                  className={`w-12 shrink-0 text-[11px] font-extrabold tracking-wide ${
                    reached ? 'text-[#f5b942]' : 'text-[#8a7355]'
                  }`}
                >
                  TIER {t.tier}
                </span>
                <span className="min-w-0 flex-1">
                  <RewardCell
                    reward={t.free}
                    reached={reached}
                    trackOpen
                    owned={t.free ? ownedSlugs.has(t.free.slug) : false}
                    granting={t.free ? granting.has(t.free.slug) : false}
                    onClaim={onClaim}
                  />
                </span>
                <span className="min-w-0 flex-1 text-right">
                  <RewardCell
                    reward={t.premium}
                    reached={reached}
                    trackOpen={hasPremium}
                    owned={t.premium ? ownedSlugs.has(t.premium.slug) : false}
                    granting={t.premium ? granting.has(t.premium.slug) : false}
                    onClaim={onClaim}
                  />
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex gap-2 text-[10px] font-bold tracking-widest text-[#5d4a33]">
          <span className="w-12 shrink-0" />
          <span className="flex-1">FREE TRACK</span>
          <span className="flex-1 text-right">PREMIUM TRACK</span>
        </div>
      </div>
    </div>
  );
}
