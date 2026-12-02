import { updateGroup } from '@/lib/api'
import { groupFormSchema, monthlyBudgetInputSchema } from '@/lib/schemas'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const updateGroupProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      groupFormValues: groupFormSchema,
      participantId: z.string().optional(),
      monthlyBudget: monthlyBudgetInputSchema,
    }),
  )
  .mutation(
    async ({
      input: { groupId, groupFormValues, participantId, monthlyBudget },
    }) => {
      await updateGroup(groupId, groupFormValues, participantId, monthlyBudget)
    },
  )
