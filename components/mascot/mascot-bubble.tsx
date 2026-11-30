interface MascotBubbleProps {
  /** Text to show, or null to hide the bubble. */
  line: string | null;
}

/** The mascot's speech bubble, in the same ink-and-card style as Pipo's in the garden. */
export function MascotBubble({ line }: MascotBubbleProps) {
  return (
    <>
      {line && (
        <p
          aria-hidden
          className="absolute right-[28%] bottom-[96%] w-max max-w-52 border-2 border-border bg-card px-2.5 py-1.5 text-xs leading-snug shadow-[2px_2px_0_0_var(--shadow-ink)] md:max-w-60 md:text-sm"
        >
          {line}
        </p>
      )}
      {/* Screen readers hear the line once, without the visual bubble */}
      <p role="status" className="sr-only">
        {line ?? ""}
      </p>
    </>
  );
}
