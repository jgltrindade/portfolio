import { highlight } from './highlight';

describe('highlight', () => {
  it('should split a line of code by kind, without losing any text', () => {
    const line = 'if (total > 10m) throw new Error("Limite, 2 itens"); // public string';
    const tokens = highlight(line);
    expect(tokens.map((token) => token.text).join('')).toBe(line);
    const of = (kind: string) => tokens.filter((token) => token.kind === kind).map((token) => token.text);
    expect(of('keyword')).toEqual(['if', 'throw', 'new']);
    expect(of('number')).toEqual(['10m']);
    expect(of('type')).toEqual(['Error']);
    expect(of('string')).toEqual(['"Limite, 2 itens"']);
    expect(of('comment')).toEqual(['// public string']);
  });

  it('should understand the triple quotes of C#', () => {
    expect(highlight('Query<long>($"""').at(-1)).toEqual({ text: '$"""', kind: 'string' });
    expect(highlight('""").First()')[0]).toEqual({ text: '"""', kind: 'string' });
  });

  it('should accept an empty line', () => {
    expect(highlight('')).toEqual([]);
  });
});
