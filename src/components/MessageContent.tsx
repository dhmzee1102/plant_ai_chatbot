interface MessageContentProps {
  text: string;
  isStreaming?: boolean;
}

interface OrderedItem {
  num: number;
  text: string;
  subItems: string[];
}

type Block =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; start: number; items: OrderedItem[] };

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

    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      flushParagraph();
      const num = Number(orderedMatch[1]);
      const itemText = cleanInlineText(orderedMatch[2]);
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'ol') {
        prev.items.push({ num, text: itemText, subItems: [] });
      } else {
        blocks.push({
          kind: 'ol',
          start: Number.isFinite(num) && num > 0 ? num : 1,
          items: [{ num, text: itemText, subItems: [] }],
        });
      }
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      flushParagraph();
      const item = cleanInlineText(bulletMatch[1]);
      const prev = blocks[blocks.length - 1];
      // Nest sub-bullets under an active numbered item so numbering never resets to 1.
      if (prev && prev.kind === 'ol' && prev.items.length > 0) {
        prev.items[prev.items.length - 1].subItems.push(item);
      } else if (prev && prev.kind === 'ul') {
        prev.items.push(item);
      } else {
        blocks.push({ kind: 'ul', items: [item] });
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
            <ol key={index} start={block.start} className="reply-list reply-ordered">
              {block.items.map((item, itemIdx) => {
                const isLastOrdered = isLastBlock && itemIdx === block.items.length - 1;
                const hasSubs = item.subItems.length > 0;
                return (
                  <li key={itemIdx} value={item.num}>
                    <span>
                      {item.text}
                      {isStreaming && isLastOrdered && !hasSubs && (
                        <span className="stream-caret" aria-hidden="true" />
                      )}
                    </span>
                    {hasSubs && (
                      <ul className="reply-sublist">
                        {item.subItems.map((sub, subIdx) => (
                          <li key={subIdx}>
                            {sub}
                            {isStreaming &&
                              isLastOrdered &&
                              subIdx === item.subItems.length - 1 && (
                                <span className="stream-caret" aria-hidden="true" />
                              )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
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
