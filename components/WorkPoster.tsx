/**
 * Code-native poster art per work: hand-drawn-feel stroke SVGs that draw
 * themselves on reveal (paths carry class="pp" + pathLength=1; the master
 * timeline scrubs stroke-dashoffset 1 -> 0 on the card copies).
 */
export default function WorkPoster({
  slug,
  accent,
  index,
  depth,
  className = "",
}: {
  slug: string;
  accent: string;
  index?: number;
  /** opt into the world's pointer parallax */
  depth?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-cream/10 ${className}`}
      data-depth={depth}
      style={{
        aspectRatio: "200 / 260",
        background: `radial-gradient(120% 100% at 30% 0%, ${accent}1f, transparent 55%), linear-gradient(170deg, #171a23, #0d0f15)`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 260"
        className="absolute inset-0 h-full w-full p-5"
        style={{ color: accent }}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Motif slug={slug} />
      </svg>
      {typeof index === "number" && (
        <span
          className="display absolute bottom-2 right-3 text-[13px] tracking-widest"
          style={{ color: `${accent}66` }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}

function Motif({ slug }: { slug: string }) {
  switch (slug) {
    case "velvet-hour":
      return (
        <>
          {/* coupe glass */}
          <path className="pp" pathLength={1} d="M42 74 L158 74" />
          <path className="pp" pathLength={1} d="M42 74 Q52 132 100 138 Q148 132 158 74" />
          <path className="pp" pathLength={1} d="M100 138 L100 196" />
          <path className="pp" pathLength={1} d="M62 202 Q100 214 138 202" />
          {/* liquid */}
          <path className="pp" pathLength={1} d="M55 88 Q100 116 145 88" strokeWidth="2" />
          {/* olive on a pick */}
          <circle className="pp" pathLength={1} cx="118" cy="66" r="9" />
          <path className="pp" pathLength={1} d="M122 58 L144 28" />
          {/* rising bubbles */}
          <circle className="pp" pathLength={1} cx="84" cy="52" r="3" />
          <circle className="pp" pathLength={1} cx="70" cy="38" r="2" />
        </>
      );
    case "last-call-tiki":
      return (
        <>
          {/* carved mask: tall hexagonal silhouette */}
          <path
            className="pp"
            pathLength={1}
            d="M66 34 L134 34 L152 92 L146 200 L100 236 L54 200 L48 92 Z"
          />
          {/* brow band */}
          <path className="pp" pathLength={1} d="M56 88 L144 88" />
          <path className="pp" pathLength={1} d="M60 76 L140 76" strokeWidth="1.5" />
          {/* deep-set eyes */}
          <path className="pp" pathLength={1} d="M66 116 L92 106 L92 126 L66 126 Z" />
          <path className="pp" pathLength={1} d="M134 116 L108 106 L108 126 L134 126 Z" />
          {/* nose notch */}
          <path className="pp" pathLength={1} d="M100 132 L92 158 L108 158 Z" />
          {/* zigzag grin */}
          <path className="pp" pathLength={1} d="M62 178 L74 192 L86 178 L98 192 L110 178 L122 192 L134 178" />
          {/* topknot leaves */}
          <path className="pp" pathLength={1} d="M88 32 Q82 14 68 10" />
          <path className="pp" pathLength={1} d="M100 32 L100 8" />
          <path className="pp" pathLength={1} d="M112 32 Q118 14 132 10" />
        </>
      );
    case "drunkmates":
      return (
        <>
          {/* two tilted steins, mid-clink */}
          <path
            className="pp"
            pathLength={1}
            d="M34 102 L44 196 Q46 210 60 208 L86 204 Q98 202 96 188 L90 92 Z"
          />
          <path className="pp" pathLength={1} d="M34 102 L90 92" strokeWidth="2" />
          <path
            className="pp"
            pathLength={1}
            d="M166 102 L156 196 Q154 210 140 208 L114 204 Q102 202 104 188 L110 92 Z"
          />
          <path className="pp" pathLength={1} d="M166 102 L110 92" strokeWidth="2" />
          {/* handles */}
          <path className="pp" pathLength={1} d="M36 122 Q16 128 22 152 Q26 170 46 170" strokeWidth="2" />
          <path className="pp" pathLength={1} d="M164 122 Q184 128 178 152 Q174 170 154 170" strokeWidth="2" />
          {/* foam wobble */}
          <path className="pp" pathLength={1} d="M40 116 Q52 108 64 114 Q76 120 88 110" strokeWidth="2" />
          <path className="pp" pathLength={1} d="M160 116 Q148 108 136 114 Q124 120 112 110" strokeWidth="2" />
          {/* clink burst */}
          <path className="pp" pathLength={1} d="M100 58 L100 36" />
          <path className="pp" pathLength={1} d="M84 66 L70 50" />
          <path className="pp" pathLength={1} d="M116 66 L130 50" />
          <circle className="pp" pathLength={1} cx="100" cy="74" r="4" />
        </>
      );
    case "strata":
    default:
      return (
        <>
          {/* crystal spires */}
          <path className="pp" pathLength={1} d="M100 28 L128 108 L114 226 L86 226 L72 108 Z" />
          <path className="pp" pathLength={1} d="M100 28 L100 226" strokeWidth="1.5" />
          <path className="pp" pathLength={1} d="M56 130 L74 172 L64 226 L44 226 L40 168 Z" />
          <path className="pp" pathLength={1} d="M146 118 L160 168 L154 226 L132 226 L128 164 Z" />
          {/* ground */}
          <path className="pp" pathLength={1} d="M30 232 L170 232" />
          {/* sparkle */}
          <path className="pp" pathLength={1} d="M158 54 L158 78 M146 66 L170 66" strokeWidth="2" />
        </>
      );
  }
}
