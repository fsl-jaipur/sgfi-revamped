import type { Game } from "@/lib/types";
import { CmsImage } from "./content";
import { SportIcon, SPORT_SYMBOLS } from "./SportIcon";

// A game's icon, in order of preference: the editor's uploaded image, the
// built-in sport icon chosen in the admin, then the first letter of the name.
// Always decorative: the game's name is shown beside it.

const SIZES = {
  md: { box: "size-14", glyph: "size-8", px: 48, img: "size-12", letter: "text-2xl" },
  lg: { box: "size-20", glyph: "size-11", px: 72, img: "size-[72px]", letter: "text-4xl" },
} as const;

export function GameIcon({ game, size = "md", className = "" }: { game: Pick<Game, "name" | "icon" | "symbol">; size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size];
  if (game.icon) {
    return <CmsImage media={game.icon} alt="" width={s.px} height={s.px} sizes={`${s.px}px`} className={`${s.img} object-contain ${className}`} />;
  }
  if (game.symbol && SPORT_SYMBOLS[game.symbol]) {
    return (
      <span className={`inline-flex ${s.box} items-center justify-center rounded-full bg-royal-50 text-royal-600 ${className}`} aria-hidden>
        <SportIcon symbol={game.symbol} className={s.glyph} />
      </span>
    );
  }
  return (
    <span className={`inline-flex ${s.box} items-center justify-center rounded-full bg-gold-100 font-display font-bold text-gold-600 ${s.letter} ${className}`} aria-hidden>
      {game.name.charAt(0)}
    </span>
  );
}
