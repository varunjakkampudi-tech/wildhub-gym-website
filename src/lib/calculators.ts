/**
 * BMI + daily-calorie (TDEE) estimates.
 *
 * Pure functions, no DOM. Formulas:
 * - BMI = kg / m² (WHO adult categories).
 * - BMR via Mifflin–St Jeor (1990), the equation most commonly
 *   recommended for general-population estimates.
 * - TDEE = BMR × activity multiplier.
 * - Goal target = TDEE ∓ 500 kcal, never below BMR for fat loss
 *   (a conservative floor so the tool never suggests crash dieting).
 *
 * Adults only (18–100): BMI categories and calorie targets here are
 * adult population estimates, not medical advice, and must never be
 * presented to minors. The UI states this and routes personal
 * guidance to the gym/trainers or a qualified professional.
 */

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type CalorieGoal = 'lose' | 'maintain' | 'gain';

export const ACTIVITY_MULTIPLIERS: Readonly<Record<ActivityLevel, number>> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export interface CalculatorInput {
  readonly sex: string;
  readonly age: number;
  readonly heightCm: number;
  readonly weightKg: number;
  readonly activity: string;
  readonly goal: string;
}

export type CalculatorErrors = Partial<
  Record<'sex' | 'age' | 'heightCm' | 'weightKg' | 'activity' | 'goal', string>
>;

export interface CalculatorResult {
  readonly bmi: number;
  readonly bmiCategory: 'Underweight' | 'Healthy' | 'Overweight' | 'Obese';
  readonly bmr: number;
  readonly tdee: number;
  readonly targetCalories: number;
  /** General daily protein range in grams (1.6–2.2 g/kg), not a prescription. */
  readonly proteinRange: readonly [number, number];
}

const LIMITS = {
  age: { min: 18, max: 100, label: 'age between 18 and 100' },
  heightCm: { min: 100, max: 250, label: 'height between 100 and 250 cm' },
  weightKg: { min: 25, max: 400, label: 'weight between 25 and 400 kg' },
} as const;

export function validateCalculatorInput(input: CalculatorInput): CalculatorErrors {
  const errors: CalculatorErrors = {};
  if (input.sex !== 'male' && input.sex !== 'female') errors.sex = 'Please select an option.';
  for (const key of ['age', 'heightCm', 'weightKg'] as const) {
    const value = input[key];
    const { min, max, label } = LIMITS[key];
    if (!Number.isFinite(value)) errors[key] = `Please enter your ${label}.`;
    else if (value < min || value > max)
      errors[key] =
        key === 'age'
          ? 'This calculator is for adults aged 18–100. Please enter an age in that range.'
          : `Please enter a ${label}.`;
  }
  if (!(input.activity in ACTIVITY_MULTIPLIERS))
    errors.activity = 'Please choose your activity level.';
  if (input.goal !== 'lose' && input.goal !== 'maintain' && input.goal !== 'gain')
    errors.goal = 'Please choose your goal.';
  return errors;
}

/** Pass the unrounded BMI; the 1-decimal display value can cross a boundary. */
export function bmiCategory(bmi: number): CalculatorResult['bmiCategory'] {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

/** Assumes validated input; call validateCalculatorInput first. */
export function calculateFitness(input: CalculatorInput): CalculatorResult {
  const sex = input.sex as Sex;
  const activity = input.activity as ActivityLevel;
  const goal = input.goal as CalorieGoal;
  const heightM = input.heightCm / 100;
  const bmiRaw = input.weightKg / (heightM * heightM);
  const bmi = Math.round(bmiRaw * 10) / 10;

  const bmrRaw =
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + (sex === 'male' ? 5 : -161);
  const bmr = Math.round(bmrRaw);
  const tdee = Math.round(bmrRaw * ACTIVITY_MULTIPLIERS[activity]);

  const adjustment = goal === 'lose' ? -500 : goal === 'gain' ? 300 : 0;
  const targetCalories = Math.max(Math.round(tdee + adjustment), goal === 'lose' ? bmr : 0);

  return {
    bmi,
    // Category from the unrounded value: e.g. raw 24.96 displays as
    // 25.0 but is still Healthy; rounding first would misclassify it.
    bmiCategory: bmiCategory(bmiRaw),
    bmr,
    tdee,
    targetCalories,
    proteinRange: [Math.round(input.weightKg * 1.6), Math.round(input.weightKg * 2.2)],
  };
}

/**
 * Fingerprint of the inputs a result was computed from. The UI stores
 * it on submit and compares on every edit: any change makes the shown
 * result (and its WhatsApp share link) stale, so both are hidden until
 * the visitor recalculates (item 13).
 */
export function calculatorFingerprint(input: CalculatorInput): string {
  return [input.sex, input.age, input.heightCm, input.weightKg, input.activity, input.goal].join(
    '|',
  );
}

export function resultsAreStale(computedFor: string | null, current: CalculatorInput): boolean {
  return computedFor !== null && computedFor !== calculatorFingerprint(current);
}
