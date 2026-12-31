import { projects } from './portfolio-content';
import { extrasOf } from './project-extras';

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('project extras', () => {
  it.each(projects.map((project) => ({ id: project.id, project })))('should be complete for $id', ({ project }) => {
    const { tagline, brand, code, repository } = extrasOf(project);
    expect(tagline.pt).not.toBe(project.category.pt);
    expect(tagline.en).toBeTruthy();
    for (const { background, ink, accent } of [brand.dark, brand.light]) {
      expect(contrast(background, ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(background, accent)).toBeGreaterThanOrEqual(4.5);
    }
    expect(code!.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(code!.lines[0]).toMatch(/^\S/);
    expect(repository!.languages.reduce((sum, [, percent]) => sum + percent, 0)).toBe(100);
  });

  it('should have a default for a project without extras', () => {
    const extras = extrasOf({ ...projects[0], id: 'novo' });
    expect(extras.tagline).toBe(projects[0].category);
    expect(extras.code).toBeUndefined();
    expect(extras.repository).toBeUndefined();
    for (const { background, ink, accent } of [extras.brand.dark, extras.brand.light]) {
      expect(contrast(background, ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(background, accent)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
