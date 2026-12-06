// A slow band of small words between two lines, used as a divider. Decorative only.
export default function WordStrip({
  words,
  reverse = false,
  className = "",
}: {
  words: string[];
  /** Scroll to the right instead of the left. */
  reverse?: boolean;
  className?: string;
}) {
  if (words.length === 0) return null;

  // About 55px a second whatever the number of words: time grows with the length of the text.
  const seconds = Math.round(words.reduce((sum, word) => sum + word.length + 4, 0) * 0.25);

  const row = (copy: number) => (
    <ul key={copy} className="word-strip-row">
      {words.map((word) => (
        <li key={word}>{word}</li>
      ))}
    </ul>
  );

  return (
    <div aria-hidden className={`word-strip ${className}`}>
      <div
        className="word-strip-track"
        data-reverse={reverse || undefined}
        style={{ animationDuration: `${seconds}s` }}
      >
        {[row(0), row(1)]}
      </div>
    </div>
  );
}
