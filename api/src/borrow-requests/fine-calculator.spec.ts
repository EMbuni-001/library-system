import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 KSh when returned on the due date', () => {
    const dueDate = new Date('2026-12-10T10:00:00.000Z');
    const returnDate = new Date('2026-12-10T17:30:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('returns 0 KSh when returned before the due date', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-08T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('returns 150 KSh when returned 3 days late at default 50 KSh/day', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-13T09:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(150);
  });
});
