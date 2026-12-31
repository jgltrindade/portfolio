export type TokenKind = 'comment' | 'string' | 'keyword' | 'number' | 'type' | 'plain';

export interface Token {
  text: string;
  kind: TokenKind;
}

/** Na ordem dos grupos da expressão abaixo. */
const KINDS: TokenKind[] = ['comment', 'string', 'keyword', 'number', 'type'];
const TOKENS =
  /(\/\/.*$)|(\$?"{3}|\$?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(public|private|protected|static|readonly|const|var|let|new|return|if|else|for|foreach|while|switch|throw|await|async|function|using|case|when|try|catch|in|not|with|typeof|undefined|this|is|null|out|true|false|bool|byte|int|long|double|decimal|string|object)\b|\b(\d[\d.]*m?)\b|\b([A-Z]\w*)\b/g;

/** Separa uma linha de C#, TypeScript ou JavaScript em partes para colorir (ver `_syntax.scss`). */
export function highlight(line: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKENS)) {
    if (match.index > end) tokens.push({ text: line.slice(end, match.index), kind: 'plain' });
    tokens.push({ text: match[0], kind: KINDS[match.slice(1).findIndex((group) => group !== undefined)] });
    end = match.index + match[0].length;
  }
  if (end < line.length) tokens.push({ text: line.slice(end), kind: 'plain' });
  return tokens;
}
