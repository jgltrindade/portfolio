export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export interface JsonLine {
  /** Nível dentro do JSON. */
  indent: number;
  key: string;
  /** Valor ou sinal, já com a vírgula no `end`. */
  text: string;
  end: string;
  kind: 'string' | 'number' | 'sign';
  /** O valor é um endereço. */
  href: string;
  /** O endereço é de uma imagem, que aparece embaixo da linha. */
  isImage: boolean;
}

/** O mesmo JSON de `JSON.stringify(value, null, 2)`, em linhas prontas para colorir. */
export function jsonLines(value: Json, indent = 0, key = '', end = ''): JsonLine[] {
  const line = (text: string, kind: JsonLine['kind'], extra: Partial<JsonLine> = {}): JsonLine => ({
    indent,
    key,
    text,
    end,
    kind,
    href: '',
    isImage: false,
    ...extra,
  });
  if (typeof value === 'string') {
    const href = /^https?:\/\//.test(value) ? value : '';
    return [line(JSON.stringify(value), 'string', { href, isImage: !!href && /\.(webp|png|jpe?g)$/.test(href) })];
  }
  if (value === null || typeof value !== 'object') return [line(String(value), 'number')];

  const isList = Array.isArray(value);
  const entries: [string, Json][] = isList ? value.map((item) => ['', item]) : Object.entries(value);
  const [open, close] = isList ? '[]' : '{}';
  if (!entries.length) return [line(open + close, 'sign')];
  return [
    line(open, 'sign', { end: '' }),
    ...entries.flatMap(([name, item], i) => jsonLines(item, indent + 1, name, i < entries.length - 1 ? ',' : '')),
    line(close, 'sign', { key: '' }),
  ];
}
