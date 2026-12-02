import { getDemoExpenses } from './seed-demo'

it('uses UTC midnight on January 1 and rolls the previous month into December', () => {
  const expenses = getDemoExpenses(new Date('2027-01-01T00:05:00Z'))

  expect(expenses.map(({ expenseDate }) => expenseDate.toISOString())).toEqual([
    '2027-01-01T00:00:00.000Z',
    '2027-01-01T00:00:00.000Z',
    '2027-01-01T00:00:00.000Z',
    '2026-12-01T00:00:00.000Z',
  ])
})

it('provides three current-month expenses totaling 24000 minor units and a separate previous-month expense', () => {
  const [first, second, third, previous] = getDemoExpenses(
    new Date('2026-07-24T22:00:00Z'),
  )
  const current = [first, second, third]

  expect(current.map(({ expenseDate }) => expenseDate.toISOString())).toEqual([
    '2026-07-01T00:00:00.000Z',
    '2026-07-02T00:00:00.000Z',
    '2026-07-03T00:00:00.000Z',
  ])
  expect(current.reduce((total, { amount }) => total + amount, 0)).toBe(24000)
  expect(previous.expenseDate.toISOString()).toBe('2026-06-01T00:00:00.000Z')
  expect(previous.amount).toBe(4500)
})
