import {
  bmiCategory,
  calculateFitness,
  calculatorFingerprint,
  resultsAreStale,
  validateCalculatorInput,
  type CalculatorInput,
} from '../src/lib/calculators';

const base: CalculatorInput = {
  sex: 'male',
  age: 30,
  heightCm: 175,
  weightKg: 80,
  activity: 'moderate',
  goal: 'maintain',
};

describe('validateCalculatorInput', () => {
  it('accepts a valid input', () => {
    expect(validateCalculatorInput(base)).toEqual({});
  });

  it('rejects missing/invalid sex, activity and goal', () => {
    const errors = validateCalculatorInput({ ...base, sex: '', activity: 'x', goal: 'y' });
    expect(errors.sex).toBeTruthy();
    expect(errors.activity).toBeTruthy();
    expect(errors.goal).toBeTruthy();
  });

  it('rejects out-of-range and non-numeric measurements', () => {
    expect(validateCalculatorInput({ ...base, age: 17 }).age).toContain('adults aged 18–100');
    expect(validateCalculatorInput({ ...base, age: 10 }).age).toContain('adults aged 18–100');
    expect(validateCalculatorInput({ ...base, age: 101 }).age).toBeTruthy();
    expect(validateCalculatorInput({ ...base, heightCm: 99 }).heightCm).toBeTruthy();
    expect(validateCalculatorInput({ ...base, heightCm: 251 }).heightCm).toBeTruthy();
    expect(validateCalculatorInput({ ...base, weightKg: Number.NaN }).weightKg).toBeTruthy();
    expect(validateCalculatorInput({ ...base, weightKg: 401 }).weightKg).toBeTruthy();
  });

  it('accepts boundary values', () => {
    expect(validateCalculatorInput({ ...base, age: 18, heightCm: 100, weightKg: 25 })).toEqual({});
    expect(validateCalculatorInput({ ...base, age: 100, heightCm: 250, weightKg: 400 })).toEqual(
      {},
    );
  });
});

describe('bmiCategory boundaries (WHO)', () => {
  it('classifies edges correctly', () => {
    expect(bmiCategory(18.49)).toBe('Underweight');
    expect(bmiCategory(18.5)).toBe('Healthy');
    expect(bmiCategory(24.9)).toBe('Healthy');
    expect(bmiCategory(24.96)).toBe('Healthy');
    expect(bmiCategory(25)).toBe('Overweight');
    expect(bmiCategory(29.9)).toBe('Overweight');
    expect(bmiCategory(29.97)).toBe('Overweight');
    expect(bmiCategory(30)).toBe('Obese');
  });

  it('categories use the unrounded BMI while the display value rounds to 1dp', () => {
    // Height 170 cm → BMI = weight / 2.89, so weight = target BMI × 2.89.
    const at = (rawBmi: number) =>
      calculateFitness({ ...base, heightCm: 170, weightKg: rawBmi * 2.89 });

    // Raw 18.49 displays as 18.5 but is still Underweight.
    expect(at(18.49)).toMatchObject({ bmi: 18.5, bmiCategory: 'Underweight' });
    expect(at(18.5)).toMatchObject({ bmi: 18.5, bmiCategory: 'Healthy' });
    // Raw 24.96 displays as 25.0 but is still Healthy, not Overweight.
    expect(at(24.96)).toMatchObject({ bmi: 25, bmiCategory: 'Healthy' });
    // Raw 29.97 displays as 30.0 but is still Overweight, not Obese.
    expect(at(29.97)).toMatchObject({ bmi: 30, bmiCategory: 'Overweight' });
    expect(at(30)).toMatchObject({ bmi: 30, bmiCategory: 'Obese' });
  });

  it('170 cm / 72.2 kg is Healthy even though it displays as 25.0', () => {
    // Raw BMI = 72.2 / 1.7² = 24.982… → displays 25.0, category Healthy.
    const r = calculateFitness({ ...base, heightCm: 170, weightKg: 72.2 });
    expect(r.bmi).toBe(25);
    expect(r.bmi.toFixed(1)).toBe('25.0');
    expect(r.bmiCategory).toBe('Healthy');
  });
});

describe('calculateFitness', () => {
  it('computes BMI, BMR (Mifflin–St Jeor), TDEE for a male', () => {
    const r = calculateFitness(base);
    // BMI 80 / 1.75² = 26.122… → 26.1
    expect(r.bmi).toBe(26.1);
    expect(r.bmiCategory).toBe('Overweight');
    // BMR 10·80 + 6.25·175 − 5·30 + 5 = 1748.75 → 1749
    expect(r.bmr).toBe(1749);
    // TDEE 1748.75 × 1.55 = 2710.56 → 2711
    expect(r.tdee).toBe(2711);
    expect(r.targetCalories).toBe(2711);
    expect(r.proteinRange).toEqual([128, 176]);
  });

  it('applies the female BMR constant (−161)', () => {
    const r = calculateFitness({ ...base, sex: 'female', activity: 'sedentary' });
    // 800 + 1093.75 − 150 − 161 = 1582.75 → 1583; TDEE ×1.2 = 1899.3 → 1899
    expect(r.bmr).toBe(1583);
    expect(r.tdee).toBe(1899);
  });

  it('adjusts target for fat loss and muscle gain', () => {
    expect(calculateFitness({ ...base, goal: 'lose' }).targetCalories).toBe(2211);
    expect(calculateFitness({ ...base, goal: 'gain' }).targetCalories).toBe(3011);
  });

  it('never suggests eating below BMR for fat loss', () => {
    // Small, sedentary person: TDEE − 500 would fall below BMR.
    const r = calculateFitness({
      sex: 'female',
      age: 60,
      heightCm: 150,
      weightKg: 45,
      activity: 'sedentary',
      goal: 'lose',
    });
    expect(r.targetCalories).toBe(r.bmr);
    expect(r.targetCalories).toBeGreaterThan(r.tdee - 500);
  });

  it('activity multipliers scale TDEE monotonically', () => {
    const levels = ['sedentary', 'light', 'moderate', 'active', 'athlete'] as const;
    const tdees = levels.map((activity) => calculateFitness({ ...base, activity }).tdee);
    for (let i = 1; i < tdees.length; i += 1) {
      expect(tdees[i]!).toBeGreaterThan(tdees[i - 1]!);
    }
  });
});

describe('stale-result invalidation (item 13)', () => {
  it('no result computed yet is never stale', () => {
    expect(resultsAreStale(null, base)).toBe(false);
  });

  it('unchanged inputs keep results valid', () => {
    expect(resultsAreStale(calculatorFingerprint(base), { ...base })).toBe(false);
  });

  it('any input change makes results stale', () => {
    const fp = calculatorFingerprint(base);
    expect(resultsAreStale(fp, { ...base, weightKg: 81 })).toBe(true);
    expect(resultsAreStale(fp, { ...base, age: 31 })).toBe(true);
    expect(resultsAreStale(fp, { ...base, goal: 'lose' })).toBe(true);
    expect(resultsAreStale(fp, { ...base, sex: 'female' })).toBe(true);
    expect(resultsAreStale(fp, { ...base, activity: 'active' })).toBe(true);
    expect(resultsAreStale(fp, { ...base, heightCm: 176 })).toBe(true);
  });
});
