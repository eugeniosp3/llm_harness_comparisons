import Image from "next/image";
import { GlassPanel } from "./GlassPanel";

export function StyleBrandStrip() {
  return (
    <GlassPanel className="overflow-hidden p-0">
      <div className="grid md:grid-cols-3">
        <div className="relative min-h-44 border-b border-white/10 md:border-b-0 md:border-r">
          <Image
            src="/resources/me.png"
            alt=""
            fill
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070708] via-transparent to-transparent" />
          <p className="absolute bottom-4 left-4 text-xs uppercase tracking-[0.16em] text-zinc-300">
            Midnight slate
          </p>
        </div>
        <div
          className="relative min-h-44 border-b border-white/10 md:border-b-0 md:border-r"
          style={{
            backgroundImage: "url(/resources/shirt.png)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-[#070708]/55 backdrop-blur-[2px]" />
          <p className="absolute bottom-4 left-4 text-xs uppercase tracking-[0.16em] text-zinc-300">
            Technical weave
          </p>
        </div>
        <div className="relative min-h-44">
          <Image
            src="/resources/watch.png"
            alt=""
            fill
            className="object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070708]/80 via-transparent to-transparent" />
          <p className="absolute bottom-4 left-4 text-xs uppercase tracking-[0.16em] text-[#e08a2e]">
            Chronograph accent
          </p>
        </div>
      </div>
    </GlassPanel>
  );
}
