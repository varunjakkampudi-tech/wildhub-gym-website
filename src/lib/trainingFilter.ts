/** Goal filtering for the training cards. Pure + unit-tested. */

export const TRAINING_GOALS = ['all', 'strength', 'muscle', 'conditioning', 'beginner'] as const;
export type TrainingGoal = (typeof TRAINING_GOALS)[number];

export function isTrainingGoal(value: string): value is TrainingGoal {
  return (TRAINING_GOALS as readonly string[]).includes(value);
}

/**
 * A card declares its goals as a space-separated list
 * (e.g. data-goals="strength muscle"). "all" matches everything.
 */
export function matchesGoal(cardGoals: string, selected: TrainingGoal): boolean {
  if (selected === 'all') return true;
  return cardGoals.split(/\s+/).filter(Boolean).includes(selected);
}
