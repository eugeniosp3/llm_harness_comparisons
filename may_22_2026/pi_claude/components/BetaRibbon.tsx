export function BetaRibbon() {
  if (process.env.NEXT_PUBLIC_BETA_BANNER !== '1') return null;
  return (
    <div className="beta-ribbon" title="Generations are demo loops in this beta.">
      ● BETA — demo generations
    </div>
  );
}
