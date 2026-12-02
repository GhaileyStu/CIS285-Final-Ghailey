import { getCurrency } from '@/lib/currency'
import '@testing-library/jest-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MonthlyBudgetCard } from './monthly-budget-card'

jest.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations:
    () =>
    (key: string, values: Record<string, string> = {}) =>
      require('../../../../../messages/en-US.json').Stats.MonthlyBudget[
        key
      ].replace(/\{(\w+)\}/g, (_: string, name: string) => values[name]),
}))

const snapshot = {
  month: '2026-12',
  budgetMinor: 20000,
  spendingMinor: 24000,
  currency: getCurrency('USD'),
}

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-31T12:00:00Z'))
})

afterEach(() => jest.useRealTimers())

it.each([
  [0, 'Under budget'],
  [19000, 'Under budget'],
  [20000, 'At budget'],
  [24000, 'Over budget by $40.00'],
])('renders the correct status for %i minor units', (spendingMinor, status) => {
  render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={{ ...snapshot, spendingMinor }}
      error={false}
      refresh={jest.fn()}
    />,
  )
  expect(screen.getByText('December 2026')).toBeVisible()
  expect(screen.getByText(status)).toBeVisible()
  if (spendingMinor > snapshot.budgetMinor) {
    expect(screen.getByRole('alert')).toHaveTextContent(status)
  } else {
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  }
  if (spendingMinor === 0)
    expect(screen.getByText('Spent: $0.00')).toBeVisible()
})

it('uses snapshot currency and offers a settings link when the budget is unset', () => {
  render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={{
        ...snapshot,
        budgetMinor: null,
        currency: getCurrency('JPY'),
      }}
      error={false}
      refresh={jest.fn()}
    />,
  )
  expect(screen.getByText('Spent: ¥24,000')).toBeVisible()
  expect(screen.getByText('No monthly budget set.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Edit budget' })).toHaveAttribute(
    'href',
    '/groups/demo/edit',
  )
})

it('distinguishes loading, missing group and a retryable query failure', () => {
  const refresh = jest.fn()
  const { rerender } = render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={undefined}
      error={false}
      refresh={refresh}
    />,
  )
  expect(
    screen.getByRole('status', { name: 'Loading monthly budget' }),
  ).toBeVisible()
  rerender(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={null}
      error={false}
      refresh={refresh}
    />,
  )
  expect(screen.getByText('This group could not be found.')).toBeVisible()
  expect(screen.queryByText(/Spent:/)).not.toBeInTheDocument()
  rerender(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={undefined}
      error
      refresh={refresh}
    />,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(refresh).toHaveBeenCalledTimes(1)
})

it('refreshes at UTC rollover and hides the previous month while awaiting the result', () => {
  const refresh = jest.fn()
  jest.setSystemTime(new Date('2026-12-31T23:59:59Z'))
  const { rerender } = render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={snapshot}
      error={false}
      refresh={refresh}
    />,
  )
  act(() => {
    jest.advanceTimersByTime(1000)
  })
  expect(refresh).toHaveBeenCalledTimes(1)
  expect(
    screen.getByRole('status', { name: 'Refreshing monthly budget' }),
  ).toBeVisible()
  expect(screen.queryByText('December 2026')).not.toBeInTheDocument()
  rerender(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={{ ...snapshot, month: '2027-01', spendingMinor: 0 }}
      error={false}
      refresh={refresh}
    />,
  )
  expect(screen.getByText('January 2027')).toBeVisible()
  expect(screen.getByText('Spent: $0.00')).toBeVisible()
})

it('rechecks month on focus without repeating the stale-month request', () => {
  const refresh = jest.fn()
  render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={snapshot}
      error={false}
      refresh={refresh}
    />,
  )
  jest.setSystemTime(new Date('2027-01-02T01:00:00Z'))
  fireEvent.focus(window)
  fireEvent.focus(window)
  expect(refresh).toHaveBeenCalledTimes(1)
  expect(
    screen.getByRole('status', { name: 'Refreshing monthly budget' }),
  ).toBeVisible()
})

it('rechecks when a suspended tab becomes visible in a new UTC month', () => {
  const refresh = jest.fn()
  render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={snapshot}
      error={false}
      refresh={refresh}
    />,
  )
  const visibility = jest
    .spyOn(document, 'visibilityState', 'get')
    .mockReturnValue('visible')
  try {
    jest.setSystemTime(new Date('2027-01-02T01:00:00Z'))
    fireEvent(document, new Event('visibilitychange'))
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(
      screen.getByRole('status', { name: 'Refreshing monthly budget' }),
    ).toBeVisible()
  } finally {
    visibility.mockRestore()
  }
})

it('cleans up rollover timers and resume listeners when unmounted', () => {
  const refresh = jest.fn()
  jest.setSystemTime(new Date('2026-12-31T23:59:59Z'))
  const { unmount } = render(
    <MonthlyBudgetCard
      groupId="demo"
      snapshot={snapshot}
      error={false}
      refresh={refresh}
    />,
  )
  const visibility = jest
    .spyOn(document, 'visibilityState', 'get')
    .mockReturnValue('visible')
  try {
    unmount()
    act(() => {
      jest.advanceTimersByTime(1000)
    })
    fireEvent.focus(window)
    fireEvent(document, new Event('visibilitychange'))
    expect(refresh).not.toHaveBeenCalled()
  } finally {
    visibility.mockRestore()
  }
})
