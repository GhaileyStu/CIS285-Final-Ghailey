import { Prisma } from '@/generated/prisma/client'
import { config } from 'dotenv'

const GROUP_ID = 'final-demo'

const participants = [
  { id: 'final-demo-ada', name: 'Ada' },
  { id: 'final-demo-bruno', name: 'Bruno' },
  { id: 'final-demo-chiara', name: 'Chiara' },
]

const expenseFixtures = [
  {
    id: 'final-demo-groceries',
    title: 'Groceries',
    amount: 8000,
    categoryId: 9,
    payer: 0,
  },
  {
    id: 'final-demo-dinner',
    title: 'Dinner',
    amount: 10000,
    categoryId: 8,
    payer: 1,
  },
  {
    id: 'final-demo-transportation',
    title: 'Transportation',
    amount: 6000,
    categoryId: 27,
    payer: 2,
  },
]

export function getDemoExpenses(now: Date) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const day = now.getUTCDate()

  return [
    ...expenseFixtures.map(({ payer, ...expense }, index) => ({
      ...expense,
      paidById: participants[payer].id,
      expenseDate: new Date(Date.UTC(year, month, Math.min(day, index + 1))),
    })),
    {
      id: 'final-demo-previous-month',
      title: 'Previous Month Expense',
      amount: 4500,
      categoryId: 0,
      paidById: participants[0].id,
      expenseDate: new Date(Date.UTC(year, month - 1, 1)),
    },
  ]
}

class ConcurrentDemoCreation extends Error {}

async function main() {
  config({ quiet: true })
  if (!process.env.POSTGRES_PRISMA_URL) {
    throw new Error('Missing application database URL')
  }
  const { prisma } = await import('@/lib/prisma')
  const existingGroup = () =>
    prisma.group.findUnique({ where: { id: GROUP_ID }, select: { id: true } })
  const reportExisting = () =>
    console.log('Group final-demo already exists. Its data was preserved.')

  try {
    if (await existingGroup()) {
      reportExisting()
      return
    }

    const expenses = getDemoExpenses(new Date())
    try {
      await prisma.$transaction(async (transaction) => {
        try {
          await transaction.group.create({
            data: {
              id: GROUP_ID,
              name: 'CIS 285 Final Project — Monthly Budget Demo',
              currency: '$',
              currencyCode: 'USD',
              monthlyBudgetMinor: 20_000,
            },
          })
        } catch (cause) {
          // Only a unique violation at the group insert can mean another seed won.
          if (
            cause instanceof Prisma.PrismaClientKnownRequestError &&
            cause.code === 'P2002'
          ) {
            throw new ConcurrentDemoCreation('Concurrent demo group insert', {
              cause,
            })
          }
          throw cause
        }

        await transaction.participant.createMany({
          data: participants.map((participant) => ({
            ...participant,
            groupId: GROUP_ID,
          })),
        })
        for (const expense of expenses) {
          await transaction.expense.create({
            data: {
              ...expense,
              groupId: GROUP_ID,
              splitMode: 'EVENLY',
              paidFor: {
                createMany: {
                  data: participants.map(({ id }) => ({
                    participantId: id,
                    shares: 1,
                  })),
                },
              },
            },
          })
        }
      })
    } catch (cause) {
      // The transaction has rolled back before checking the winner's row.
      if (
        !(cause instanceof ConcurrentDemoCreation) ||
        !(await existingGroup())
      )
        throw cause
      reportExisting()
      return
    }
    console.log('Created final-demo. Open /groups/final-demo and select Stats.')
  } finally {
    await prisma.$disconnect()
  }
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    const code =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      /^P\d{4}$/.test(error.code)
        ? ` (${error.code})`
        : ''
    console.error(
      `Could not seed final-demo${code}. Check the database connection and applied migrations.`,
    )
    process.exitCode = 1
  })
}
