import { codeSamplesOf } from './code-samples';
import { projects } from './portfolio-content';

describe('code samples', () => {
  it.each(projects.map((project) => ({ id: project.id, project })))('should have a few for $id', ({ project }) => {
    const samples = codeSamplesOf(project);
    expect(samples.length).toBeGreaterThanOrEqual(5);
    expect(new Set(samples.map(({ url }) => url)).size).toBe(samples.length);
    for (const { note, lines, url, firstLine } of samples) {
      expect(url).toMatch(/^https:\/\/github\.com\/jgltrindade\/[^/]+\/blob\/[0-9a-f]{40}\/.+#L\d+-L\d+$/);
      expect(url.endsWith(`#L${firstLine}-L${firstLine + lines.length - 1}`)).toBe(true);
      expect(note.pt).not.toBe(note.en);
      expect(lines[0]).toMatch(/^\S/);
      // Cabe inteiro na tela do celular.
      expect(lines.length).toBeLessThanOrEqual(18);
    }
  });

  it('should be empty for a project without samples or without a public repository', () => {
    expect(codeSamplesOf({ ...projects[0], id: 'novo' })).toEqual([]);
    expect(codeSamplesOf({ ...projects[0], repositoryUrl: '' })).toEqual([]);
  });
});
