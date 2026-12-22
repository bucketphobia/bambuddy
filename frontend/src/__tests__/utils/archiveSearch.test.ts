import { describe, it, expect } from 'vitest';
import { archiveMatchesWords, archiveSearchWords } from '../../utils/archiveSearch';

const archive = {
  print_name: 'Desk_Cable-Clip v2',
  filename: 'plate_1.gcode.3mf',
  tags: 'office, gift',
  notes: 'Printed for Sam',
  designer: 'MakerJane',
  filament_type: 'PETG',
  project_name: 'Voron Build',
};
const matches = (query: string, overrides: Partial<typeof archive> | { print_name: null } = {}) =>
  archiveMatchesWords({ ...archive, ...overrides }, archiveSearchWords(query));

describe('archive search', () => {
  it.each(['cable clip', 'clip desk', 'cable_clip', 'Cable-Clip', 'CAB', '  clip  ', 'Desk_Cable-Clip v2'])(
    'matches the name for "%s"',
    (query) => expect(matches(query)).toBe(true)
  );

  it.each(['gcode.3mf', 'gift', 'sam', 'makerjane', 'petg', 'voron'])('matches the other fields for "%s"', (query) =>
    expect(matches(query)).toBe(true)
  );

  it('matches words spread over several fields', () => {
    expect(matches('petg clip office')).toBe(true);
  });

  it.each([
    ['pokemon', 'Pokémon Ball'],
    ['pokémon', 'Pokemon Ball'],
    ['POKÉMON', 'Poke\u0301mon Ball'],
    ['gehause', 'Gehäuse'],
    ['احمد', 'أحمد'],
  ])('ignores accents: "%s" finds "%s"', (query, print_name) => {
    expect(matches(query, { print_name })).toBe(true);
  });

  it('needs every word', () => {
    expect(matches('cable tray')).toBe(false);
  });

  it('does not match a word across two fields', () => {
    expect(matches('v2plate')).toBe(false);
  });

  it.each(['', '   ', '-'])('matches everything for "%s"', (query) => expect(matches(query)).toBe(true));

  it('handles missing fields', () => {
    const empty = { print_name: null, tags: null, notes: null, designer: null, filament_type: null, project_name: null };
    expect(archiveMatchesWords({ filename: 'benchy.3mf', ...empty }, ['benchy'])).toBe(true);
    expect(archiveMatchesWords({ filename: 'benchy.3mf', ...empty }, ['null'])).toBe(false);
  });
});
