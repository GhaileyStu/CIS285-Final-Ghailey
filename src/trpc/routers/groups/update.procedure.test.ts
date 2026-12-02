import { Prisma } from '@/generated/prisma/client'
import { createTRPCRouter } from '@/trpc/init'
import { prisma } from '../../../lib/prisma'
import { updateGroupProcedure } from './update.procedure'

// Direct tRPC callers bypass HTTP serialization.
jest.mock('superjson', () => ({
  registerCustom: jest.fn(),
  serialize: jest.fn(),
  deserialize: jest.fn(),
}))

jest.mock('../../../lib/prisma', () => ({
  prisma: {
    activity: { create: jest.fn() },
    group: { findUnique: jest.fn(), update: jest.fn() },
    $transaction: jest.fn(),
  },
}))

jest.mock('../../../lib/random', () => ({ randomId: () => 'generated-id' }))

const caller = createTRPCRouter({ update: updateGroupProcedure }).createCaller(
  {},
)
const findGroup = jest.mocked(prisma.group.findUnique)
const updateGroup = jest.mocked(prisma.group.update)
const logActivity = jest.mocked(prisma.activity.create)

const stored = {
  id: 'group-1',
  name: 'Trip',
  information: null,
  currency: '$',
  currencyCode: 'USD',
  monthlyBudgetMinor: 4200,
  createdAt: new Date(0),
  deleteAt: null,
  participants: [
    { id: 'p1', name: 'Pat', groupId: 'group-1' },
    { id: 'p2', name: 'Sam', groupId: 'group-1' },
  ],
}

const input = {
  groupId: stored.id,
  participantId: 'p1',
  groupFormValues: {
    name: 'Updated trip',
    information: 'Updated details',
    currency: '$',
    currencyCode: 'USD',
    participants: [{ id: 'p1', name: 'Pat updated' }, { name: 'Alex' }],
  },
}
const yenInput = {
  ...input,
  groupFormValues: {
    ...input.groupFormValues,
    currency: '¥',
    currencyCode: 'JPY',
  },
}
const snapshot = {
  id: stored.id,
  currency: '$',
  currencyCode: 'USD',
  monthlyBudgetMinor: 4200,
}

beforeEach(() => {
  jest.resetAllMocks()
  findGroup.mockResolvedValue(stored)
  updateGroup.mockResolvedValue(stored)
  jest
    .mocked(prisma.$transaction)
    .mockImplementation(async (callback) =>
      typeof callback === 'function' ? callback(prisma) : Promise.all(callback),
    )
})

it('stores exact integer minor units and preserves the existing group and participant update', async () => {
  await expect(
    caller.update({ ...input, monthlyBudget: ' 12,05 ' }),
  ).resolves.toBeUndefined()
  expect(logActivity).toHaveBeenCalledWith({
    data: expect.objectContaining({
      groupId: stored.id,
      participantId: 'p1',
      activityType: 'UPDATE_GROUP',
    }),
  })
  expect(updateGroup).toHaveBeenCalledWith({
    where: snapshot,
    data: {
      name: 'Updated trip',
      information: 'Updated details',
      currency: '$',
      currencyCode: 'USD',
      monthlyBudgetMinor: 1205,
      participants: {
        deleteMany: [stored.participants[1]],
        updateMany: [{ where: { id: 'p1' }, data: { name: 'Pat updated' } }],
        createMany: { data: [{ id: expect.any(String), name: 'Alex' }] },
      },
    },
  })
  expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function), {
    isolationLevel: 'Serializable',
  })
})

it('preserves the budget for legacy callers omitting the field', async () => {
  await caller.update(input)
  expect(updateGroup.mock.calls[0]?.[0].data).not.toHaveProperty(
    'monthlyBudgetMinor',
  )
})

it('preserves the existing code and budget when the currency code is omitted', async () => {
  await caller.update({
    ...input,
    groupFormValues: { ...input.groupFormValues, currencyCode: undefined },
  })
  expect(updateGroup.mock.calls[0]?.[0].data).not.toHaveProperty(
    'monthlyBudgetMinor',
  )
})

it('rejects a numeric wire input before any writes', async () => {
  // Reflect.apply simulates the payload of an untyped network caller.
  await expect(
    Reflect.apply(caller.update, undefined, [{ ...input, monthlyBudget: 12 }]),
  ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
  expect(logActivity).not.toHaveBeenCalled()
  expect(updateGroup).not.toHaveBeenCalled()
})

it('treats null and empty codes as the same custom currency', async () => {
  findGroup.mockResolvedValue({
    ...stored,
    currency: 'pts',
    currencyCode: null,
  })
  await caller.update({
    ...input,
    groupFormValues: {
      ...input.groupFormValues,
      currencyCode: '',
      currency: 'pts',
    },
  })
  expect(updateGroup.mock.calls[0]?.[0].data).not.toHaveProperty(
    'monthlyBudgetMinor',
  )
})

it('requires a choice for a custom symbol change', async () => {
  findGroup.mockResolvedValue({
    ...stored,
    currency: 'pts',
    currencyCode: null,
  })
  await expect(
    caller.update({
      ...input,
      groupFormValues: {
        ...input.groupFormValues,
        currencyCode: '',
        currency: 'TOK',
      },
    }),
  ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
  expect(logActivity).not.toHaveBeenCalled()
  expect(updateGroup).not.toHaveBeenCalled()
})

it('compares recognized codes independently of the displayed symbol', async () => {
  await caller.update({
    ...input,
    groupFormValues: { ...input.groupFormValues, currency: 'US$' },
  })
  expect(updateGroup.mock.calls[0]?.[0].data).not.toHaveProperty(
    'monthlyBudgetMinor',
  )
})

it('rejects changing currency without a deliberate choice when a budget is set', async () => {
  await expect(caller.update(yenInput)).rejects.toMatchObject({
    code: 'BAD_REQUEST',
    message: expect.stringContaining('Clear the monthly budget'),
  })
  expect(logActivity).not.toHaveBeenCalled()
  expect(updateGroup).not.toHaveBeenCalled()
})

it('allows a currency change without an explicit choice if no budget exists', async () => {
  findGroup.mockResolvedValue({ ...stored, monthlyBudgetMinor: null })
  await caller.update(yenInput)
  expect(updateGroup.mock.calls[0]?.[0].data).toMatchObject({
    currencyCode: 'JPY',
  })
  expect(updateGroup.mock.calls[0]?.[0].data).not.toHaveProperty(
    'monthlyBudgetMinor',
  )
})

it('clears the budget without changing currency', async () => {
  await caller.update({ ...input, monthlyBudget: null })
  expect(updateGroup.mock.calls[0]?.[0].data).toMatchObject({
    monthlyBudgetMinor: null,
  })
})

it.each([
  [null, null],
  ['2400', 2400],
])(
  'writes currency and explicit budget %j together',
  async (monthlyBudget, expected) => {
    await caller.update({ ...yenInput, monthlyBudget })
    expect(updateGroup.mock.calls[0]?.[0]).toMatchObject({
      where: snapshot,
      data: { currencyCode: 'JPY', monthlyBudgetMinor: expected },
    })
  },
)

it.each(['', '-1', '20.001', '10000000.01', '1e2'])(
  'rejects %j before any writes',
  async (monthlyBudget) => {
    await expect(
      caller.update({ ...input, monthlyBudget }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
    expect(logActivity).not.toHaveBeenCalled()
    expect(updateGroup).not.toHaveBeenCalled()
  },
)

it('validates a replacement using the target currency precision', async () => {
  await expect(
    caller.update({ ...yenInput, monthlyBudget: '30.05' }),
  ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
  expect(logActivity).not.toHaveBeenCalled()
  expect(updateGroup).not.toHaveBeenCalled()
})

it.each(['P2025', 'P2034'])(
  'returns a refresh-and-retry conflict for Prisma %s',
  async (code) => {
    updateGroup.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Snapshot changed', {
        code,
        clientVersion: '7.10.0',
      }),
    )
    await expect(
      caller.update({ ...yenInput, monthlyBudget: '300' }),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      message: expect.stringContaining('Refresh and try again'),
    })
    expect(updateGroup.mock.calls[0]?.[0].where).toEqual(snapshot)
  },
)
