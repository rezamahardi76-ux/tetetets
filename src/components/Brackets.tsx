interface BracketsProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wraps children in a "frame" with HUD-style corner brackets.
 * Use as a presentational decorator on cards / panels.
 */
export function Brackets({
  children,
  className = "",
}: BracketsProps): React.ReactElement {
  return (
    <div className={`brackets ${className}`.trim()}>
      <span className="br-bl" aria-hidden />
      <span className="br-br" aria-hidden />
      {children}
    </div>
  );
}
