import { isTrainingGoal, matchesGoal } from '../src/lib/trainingFilter';

describe('matchesGoal', () => {
  it('"all" matches every card', () => {
    expect(matchesGoal('strength muscle', 'all')).toBe(true);
    expect(matchesGoal('', 'all')).toBe(true);
  });

  it('matches declared goals only', () => {
    expect(matchesGoal('strength muscle', 'strength')).toBe(true);
    expect(matchesGoal('strength muscle', 'conditioning')).toBe(false);
    expect(matchesGoal('beginner', 'beginner')).toBe(true);
    expect(matchesGoal('', 'beginner')).toBe(false);
  });

  it('tolerates extra whitespace', () => {
    expect(matchesGoal('  strength   muscle ', 'muscle')).toBe(true);
  });
});

describe('isTrainingGoal', () => {
  it('accepts known goals and rejects others', () => {
    expect(isTrainingGoal('conditioning')).toBe(true);
    expect(isTrainingGoal('cardio')).toBe(false);
    expect(isTrainingGoal('')).toBe(false);
  });
});
