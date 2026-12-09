interface MessageContentProps {
  text: string;
  isStreaming?: boolean;
}

type Block =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] };

// Strips residual **bold** markers if an offline or model reply includes them.
function cleanInlineText(raw: string): string {
  return raw.replace(/\*\*(.*?)\*\*/g, '$1');
}

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.split('\n');
  let paragraphLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ kind: 'p', text: cleanInlineText(paragraphLines.join('\n')) });
      paragraphLines = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph();
      const item = cleanInlineText(bulletMatch[1]);
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'ul') {
        prev.items.push(item);
      } else {
        blocks.push({ kind: 'ul', items: [item] });
      }
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      const item = cleanInlineText(orderedMatch[1]);
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'ol') {
        prev.items.push(item);
      } else {
        blocks.push({ kind: 'ol', items: [item] });
      }
      continue;
    }

    paragraphLines.push(rawLine);
  }

  flushParagraph();
  return blocks;
}

export function MessageContent({ text, isStreaming = false }: MessageContentProps) {
  const blocks = parseBlocks(text);

  return (
    <div className="prose-reply">
      {blocks.map((block, index) => {
        const isLastBlock = index === blocks.length - 1;

        if (block.kind === 'ul') {
          return (
            <ul key={index} className="reply-list">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {item}
                  {isStreaming && isLastBlock && itemIdx === block.items.length - 1 && (
                    <span className="stream-caret" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ul>
          );
        }

        if (block.kind === 'ol') {
          return (
            <ol key={index} className="reply-list reply-ordered">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  {item}
                  {isStreaming && isLastBlock && itemIdx === block.items.length - 1 && (
                    <span className="stream-caret" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={index} className="reply-paragraph">
            {block.text}
            {isStreaming && isLastBlock && (
              <span className="stream-caret" aria-hidden="true" />
            )}
          </p>
        );
      })}
    </div>
  );
}
