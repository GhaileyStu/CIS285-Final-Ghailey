'use client'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency } from '@/lib/utils'
import type { AppRouterOutput } from '@/trpc/routers/_app'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect, useState } from 'react'

type Snapshot = AppRouterOutput['groups']['stats']['overview']['monthlyBudget']

const utcMonth = () => new Date().toISOString().slice(0, 7)

export function MonthlyBudgetCard({
  groupId,
  snapshot,
  error,
  refresh,
}: {
  groupId: string
  snapshot: Snapshot | undefined
  error: boolean
  refresh: () => void
}) {
  const t = useTranslations('Stats.MonthlyBudget')
  const locale = useLocale()
  const [currentMonth, setCurrentMonth] = useState(utcMonth)
  const snapshotMonth = snapshot?.month

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let requestedMonth: string | undefined
    const checkMonth = () => {
      clearTimeout(timer)
      const now = new Date()
      const month = now.toISOString().slice(0, 7)
      setCurrentMonth(month)
      if (snapshotMonth && snapshotMonth < month && requestedMonth !== month) {
        requestedMonth = month
        refresh()
      }
      const nextMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1)
      // Browser timers cannot represent a delay spanning some calendar months.
      timer = setTimeout(
        checkMonth,
        Math.min(nextMonth - now.getTime(), 2 ** 31 - 1),
      )
    }
    const checkVisibleMonth = () => {
      if (document.visibilityState === 'visible') checkMonth()
    }

    checkMonth()
    window.addEventListener('focus', checkMonth)
    document.addEventListener('visibilitychange', checkVisibleMonth)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', checkMonth)
      document.removeEventListener('visibilitychange', checkVisibleMonth)
    }
  }, [snapshotMonth, refresh])

  const usable =
    snapshot && snapshot.month >= currentMonth ? snapshot : undefined
  const monthLabel =
    usable &&
    new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${usable.month}-01T00:00:00Z`))
  const amount = (minor: number) =>
    usable && formatCurrency(usable.currency, minor, locale)

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        {monthLabel && (
          <p className="text-sm text-muted-foreground">{monthLabel}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {error ? (
          <Alert variant="destructive">
            <AlertDescription className="flex flex-wrap items-center gap-2">
              {t('error')}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={refresh}
              >
                {t('retry')}
              </Button>
            </AlertDescription>
          </Alert>
        ) : snapshot === null ? (
          <p className="text-sm text-muted-foreground">{t('missing')}</p>
        ) : !usable ? (
          <div
            role="status"
            aria-label={t(snapshot ? 'refreshing' : 'loading')}
          >
            <Skeleton className="h-6 w-48" />
          </div>
        ) : (
          <>
            <p>{t('spent', { amount: amount(usable.spendingMinor) ?? '' })}</p>
            {usable.budgetMinor === null ? (
              <p className="text-sm text-muted-foreground">{t('unset')}</p>
            ) : (
              <>
                <p>
                  {t('budget', { amount: amount(usable.budgetMinor) ?? '' })}
                </p>
                {usable.spendingMinor > usable.budgetMinor ? (
                  <Alert variant="destructive">
                    <AlertDescription>
                      {t('over', {
                        amount:
                          amount(usable.spendingMinor - usable.budgetMinor) ??
                          '',
                      })}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <p>
                    {t(
                      usable.spendingMinor === usable.budgetMinor
                        ? 'at'
                        : 'under',
                    )}
                  </p>
                )}
              </>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link href={`/groups/${groupId}/edit`}>{t('edit')}</Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  )
}
