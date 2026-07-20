interface Props {
  name?: string;
}

/**
 * Tiny dependency-free icon set. Kept local rather than pulling in a full
 * icon library so the extension bundle stays small. Add a case here when
 * a new module wants its own glyph.
 */
export function ModuleIcon({ name }: Props) {
  switch (name) {
    case "palette":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22a10 10 0 1 1 0-20 8 8 0 0 1 0 16h-1.5a1.5 1.5 0 0 1 0-3H11a1 1 0 0 0 0-2H9.5A2.5 2.5 0 0 1 7 10.5 2.5 2.5 0 0 1 9.5 8H12" />
          <circle cx="7.5" cy="10.5" r="1" fill="currentColor" />
          <circle cx="9" cy="7" r="1" fill="currentColor" />
        </svg>
      );
    case "link":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 4.5" />
          <path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L12.5 19.5" />
        </svg>
      );
    case "braces":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 3a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2" />
          <path d="M16 3a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2" />
        </svg>
      );
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="2" />
        </svg>
      );
  }
}
