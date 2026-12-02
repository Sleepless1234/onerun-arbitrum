/**
 * The Wardrobe: cosmetic skin picker. Skins are purely visual.
 * Ownership comes from soulbound entitlements (on-chain when a wallet
 * is connected, local testnet-preview grants otherwise) — see
 * src/lib/entitlements.ts. Equipping is always free and instant.
 */
import { SKINS, skinSlug, unlockLabel, type Skin } from './skins';

type Props = {
  equippedSkinId: string;
  ownedSlugs: ReadonlySet<string>;
  /** Slugs proven on-chain (subset of ownedSlugs). */
  onChainSlugs: ReadonlySet<string>;
  onEquip: (skinId: string) => void;
};

/** Tiny procedural cloak preview in the skin's palette. */
function SkinPreview({ skin }: { skin: Skin }) {
  const p = skin.palette;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <ellipse cx="22" cy="38" rx="11" ry="3" fill={p.ring} />
      <path d="M11 36 L22 12 L33 36 Z" fill={p.cloakDark} />
      <path d="M13.5 35 L22 14.5 L30.5 35 Z" fill={p.cloak} />
      <circle cx="22" cy="16.5" r="5.5" fill={p.hood} />
      <circle cx="22" cy="17.5" r="3.6" fill="#2b211a" />
      <circle cx="20.6" cy="17.2" r="0.8" fill="#ffd9a0" />
      <circle cx="23.4" cy="17.2" r="0.8" fill="#ffd9a0" />
      <circle cx="31" cy="27" r="2.2" fill="#ffe9b8" />
    </svg>
  );
}

export function Wardrobe({ equippedSkinId, ownedSlugs, onChainSlugs, onEquip }: Props) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <h2 className="text-sm font-extrabold tracking-widest text-[#c9b18c]">WARDROBE</h2>
        <span className="text-[11px] font-semibold text-[#8a7355]">
          Cosmetics only — never affect your run
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {SKINS.map((skin) => {
          const slug = skinSlug(skin.id);
          const owned = skin.unlock.type === 'default' || ownedSlugs.has(slug);
          const equipped = equippedSkinId === skin.id;
          const onChain = onChainSlugs.has(slug);
          return (
            <div
              key={skin.id}
              className={`rounded-xl border px-3 py-2.5 ${
                equipped
                  ? 'border-[#f5b942] bg-[#2b2114]'
                  : 'border-[#3a2b1c] bg-[#241b13]'
              }`}
            >
              <div className="flex items-center gap-2">
                <SkinPreview skin={skin} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[#f4e3c8]">
                    {skin.name}
                  </div>
                  <div className="text-[10px] font-semibold tracking-wide text-[#8a7355]">
                    {owned
                      ? onChain
                        ? 'Owned · on-chain'
                        : skin.unlock.type === 'default'
                          ? 'Owned'
                          : 'Owned · local preview'
                      : unlockLabel(skin)}
                  </div>
                </div>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-[#c9b18c]">{skin.description}</p>
              <button
                type="button"
                disabled={!owned || equipped}
                onClick={() => onEquip(skin.id)}
                className={`mt-2 w-full rounded-lg py-1.5 text-xs font-extrabold transition active:translate-y-px ${
                  equipped
                    ? 'bg-[#f5b942] text-[#17120e]'
                    : owned
                      ? 'bg-[#3a2b1c] text-[#f4e3c8] shadow-[0_2px_0_#17120e]'
                      : 'cursor-not-allowed bg-[#1e1610] text-[#5d4a33]'
                }`}
              >
                {equipped ? 'Equipped' : owned ? 'Equip' : 'Locked'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
