import { GOALS, PREFERRED_TIMES, validateEnquiry } from '../src/lib/validation';

const valid = { name: 'Varun Rahul', goal: GOALS[0], preferredTime: PREFERRED_TIMES[0] };

describe('validateEnquiry', () => {
  it('accepts a complete enquiry', () => {
    expect(validateEnquiry(valid)).toEqual({ valid: true, errors: {} });
  });

  it('rejects empty and too-short names', () => {
    expect(validateEnquiry({ ...valid, name: '  ' }).errors.name).toBeTruthy();
    expect(validateEnquiry({ ...valid, name: 'V' }).errors.name).toBeTruthy();
  });

  it('rejects names with digits or symbols', () => {
    expect(validateEnquiry({ ...valid, name: 'Varun123' }).valid).toBe(false);
  });

  it('accepts Telugu and punctuated names', () => {
    expect(validateEnquiry({ ...valid, name: 'వరుణ్' }).valid).toBe(true);
    expect(validateEnquiry({ ...valid, name: "D'Souza" }).valid).toBe(true);
  });

  it('requires goal and preferred time from the known lists', () => {
    const r = validateEnquiry({ name: 'Varun', goal: '', preferredTime: 'whenever' });
    expect(r.valid).toBe(false);
    expect(r.errors.goal).toBeTruthy();
    expect(r.errors.preferredTime).toBeTruthy();
  });

  it('caps the optional message length', () => {
    expect(validateEnquiry({ ...valid, message: 'x'.repeat(501) }).errors.message).toBeTruthy();
    expect(validateEnquiry({ ...valid, message: 'x'.repeat(500) }).valid).toBe(true);
  });
});
