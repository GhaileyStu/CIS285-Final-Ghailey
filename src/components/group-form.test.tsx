import '@testing-library/jest-dom'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { TRPCClientError } from '@trpc/client'
import { GroupForm, type Props } from './group-form'

jest.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: (namespace: string) => {
    const messages = require('../../messages/en-US.json')
    const lookup = (key: string) =>
      `${namespace}.${key}`
        .split('.')
        .reduce((value, part) => value?.[part], messages)
    return Object.assign(
      (key: string, values: Record<string, string | number> = {}) =>
        (lookup(key) ?? key).replace(/\{(\w+)\}/g, (_: string, name: string) =>
          String(values[name]),
        ),
      { has: (key: string) => lookup(key) !== undefined },
    )
  },
}))

jest.mock('./delete-group-button', () => ({ DeleteGroupButton: () => null }))
jest.mock('../lib/analytics/context', () => ({ useAnalytics: () => jest.fn() }))
jest.mock('./currency-selector', () => ({
  CurrencySelector: ({
    defaultValue,
    onValueChange,
  }: {
    defaultValue: string
    onValueChange: (value: string) => void
  }) => (
    <select
      aria-label="Currency choice"
      value={defaultValue}
      onChange={(event) => onValueChange(event.target.value)}
    >
      <option value="USD">USD</option>
      <option value="JPY">JPY</option>
    </select>
  ),
}))

const group: NonNullable<Props['group']> = {
  id: 'group-1',
  name: 'Trip',
  currency: '$',
  currencyCode: 'USD',
  monthlyBudgetMinor: 20000,
  information: null,
  createdAt: new Date(0),
  deleteAt: null,
  participants: [{ id: 'p1', groupId: 'group-1', name: 'Pat' }],
}

const budget = () => screen.getByRole('textbox', { name: /Monthly budget/ })
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save' }))
const currency = (value: string) =>
  fireEvent.change(screen.getByRole('combobox', { name: 'Currency choice' }), {
    target: { value },
  })

it('does not offer a budget editor during ordinary group creation', () => {
  render(<GroupForm onSubmit={jest.fn()} />)
  expect(
    screen.queryByRole('textbox', { name: /Monthly budget/ }),
  ).not.toBeInTheDocument()
})

it('prefills the budget and omits an untouched draft while saving existing settings', async () => {
  const onSubmit = jest.fn(async () => {})
  render(<GroupForm group={group} onSubmit={onSubmit} />)
  expect(budget()).toHaveValue('200.00')
  save()
  await screen.findByText('Group settings saved.')
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      name: 'Trip',
      participants: [{ id: 'p1', name: 'Pat' }],
    }),
    undefined,
    undefined,
  )
})

it('keeps a blank draft invalid until the user explicitly clears it', async () => {
  const onSubmit = jest.fn(async () => {})
  render(<GroupForm group={group} onSubmit={onSubmit} />)
  fireEvent.change(budget(), { target: { value: '' } })
  save()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Enter a positive amount',
  )
  expect(onSubmit).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Clear budget' }))
  expect(
    screen.getByText('The budget will be cleared when you save.'),
  ).toBeVisible()
  save()
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), undefined, null),
  )
})

it('requires a fresh choice in the target currency and restores the original amount on return', async () => {
  const onSubmit = jest.fn(async () => {})
  render(<GroupForm group={group} onSubmit={onSubmit} />)
  currency('JPY')
  expect(budget()).toHaveAccessibleName('Monthly budget (JPY)')
  expect(budget()).toHaveValue('')
  save()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Clear the budget or enter a new amount',
  )
  expect(onSubmit).not.toHaveBeenCalled()
  currency('USD')
  expect(budget()).toHaveValue('200.00')
  currency('JPY')
  fireEvent.change(budget(), { target: { value: '3000' } })
  save()
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ currencyCode: 'JPY' }),
      undefined,
      '3000',
    ),
  )
})

it('retains a draft when saving fails and disables the save button while pending', async () => {
  let rejectSave: (reason: Error) => void = () => {}
  const onSubmit = jest.fn(
    () =>
      new Promise<void>((_, reject) => {
        rejectSave = reject
      }),
  )
  render(<GroupForm group={group} onSubmit={onSubmit} />)
  fireEvent.change(budget(), { target: { value: '320,50' } })
  save()
  const pending = await screen.findByRole('button', { name: 'Saving…' })
  expect(pending).toBeDisabled()
  fireEvent.click(pending)
  expect(onSubmit).toHaveBeenCalledTimes(1)
  rejectSave(new TRPCClientError('Network error'))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Your changes are still here',
  )
  expect(budget()).toHaveValue('320,50')
  expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
})

it('offers refresh guidance for a concurrent save conflict and preserves the budget draft', async () => {
  const onSubmit = jest.fn(async () => {
    throw new TRPCClientError('Group settings changed', {
      result: {
        error: {
          code: -32009,
          message: 'Group settings changed',
          data: { code: 'CONFLICT' },
        },
      },
    })
  })
  render(<GroupForm group={group} onSubmit={onSubmit} />)
  fireEvent.change(budget(), { target: { value: '250.25' } })
  save()
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Refresh to review the latest settings, then try again.',
  )
  expect(budget()).toHaveValue('250.25')
})
