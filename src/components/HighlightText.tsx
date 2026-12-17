interface HighlightTextProps {
  text: string;
}

const VERIFY_PATTERN = /(\[확인 필요[^\]]*\])/g;

export function HighlightText({ text }: HighlightTextProps) {
  const parts = text.split(VERIFY_PATTERN);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("[확인 필요") && part.endsWith("]")) {
          return (
            <mark
              key={index}
              className="inline-block rounded-md bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-950 ring-1 ring-amber-300/80"
            >
              {part}
            </mark>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
