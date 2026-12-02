'use client'

import { GroupForm } from '@/components/group-form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RuntimeFeatureFlags } from '@/lib/featureFlags'
import { trpc } from '@/trpc/client'
import { useTranslations } from 'next-intl'
import { useCurrentGroup } from '../current-group-context'

export const EditGroup = ({
  runtimeFeatureFlags,
}: {
  runtimeFeatureFlags: RuntimeFeatureFlags
}) => {
  const t = useTranslations('GroupForm.MonthlyBudget')
  const { groupId } = useCurrentGroup()
  const { data, isLoading } = trpc.groups.getDetails.useQuery({ groupId })
  const { mutateAsync } = trpc.groups.update.useMutation()
  const utils = trpc.useUtils()

  if (isLoading) return <></>
  if (!data?.group) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{t('loadError')}</AlertDescription>
      </Alert>
    )
  }

  return (
    <GroupForm
      key={groupId}
      group={data.group}
      onSubmit={async (groupFormValues, participantId, monthlyBudget) => {
        await mutateAsync({
          groupId,
          participantId,
          groupFormValues,
          ...(monthlyBudget === undefined ? {} : { monthlyBudget }),
        })
        await utils.groups.invalidate()
      }}
      protectedParticipantIds={data?.participantsWithExpenses}
      enableGroupDeletion={runtimeFeatureFlags.enableGroupDeletion}
    />
  )
}
