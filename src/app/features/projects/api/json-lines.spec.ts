import { Json, jsonLines } from './json-lines';

describe('jsonLines', () => {
  it('should give the same text as JSON.stringify', () => {
    const value: Json = {
      nome: 'Projeto "A"',
      nada: null,
      no_ar: true,
      testes: 12,
      vazio: [],
      telas: [{ legenda: 'Capa' }, 'https://exemplo.test/capa.webp'],
    };
    const text = jsonLines(value)
      .map(({ indent, key, text, end }) => `${'  '.repeat(indent)}${key && `"${key}": `}${text}${end}`)
      .join('\n');
    expect(text).toBe(JSON.stringify(value, null, 2));
  });

  it('should mark addresses and images', () => {
    const [, link, image, plain] = jsonLines(['https://exemplo.test/', 'https://exemplo.test/a.webp', 'a.webp']);
    expect([link.href, link.isImage]).toEqual(['https://exemplo.test/', false]);
    expect(image.isImage).toBe(true);
    expect([plain.href, plain.isImage]).toEqual(['', false]);
  });
});
