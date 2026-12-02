import { DeleteGroupButton } from '@/components/delete-group-button'
import { SubmitButton } from '@/components/submit-button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Locale } from '@/i18n/request'
import { useAnalytics } from '@/lib/analytics/context'
import type { getGroup } from '@/lib/api'
import { defaultCurrencyList, getCurrency } from '@/lib/currency'
import { parseMonthlyBudget } from '@/lib/monthly-budget'
import {
  GROUP_INFORMATION_MAX,
  groupFormSchema,
  GroupFormValues,
} from '@/lib/schemas'
import { formatAmountAsDecimal, getCurrencyFromGroup } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { TRPCClientError } from '@trpc/client'
import { Save, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { CurrencySelector } from './currency-selector'
import { Textarea } from './ui/textarea'

export type Props = {
  group?: NonNullable<Awaited<ReturnType<typeof getGroup>>>
  onSubmit: (
    groupFormValues: GroupFormValues,
    participantId?: string,
    monthlyBudget?: string | null,
  ) => Promise<void>
  protectedParticipantIds?: string[]
  /** Resolved on the server, since the runtime variable is not public. */
  defaultCurrencyCode?: string
  /** Whether to offer deleting the group (ENABLE_GROUP_DELETION). */
  enableGroupDeletion?: boolean
}

export function GroupForm({
  group,
  onSubmit,
  protectedParticipantIds = [],
  defaultCurrencyCode = 'USD',
  enableGroupDeletion = false,
}: Props) {
  const locale = useLocale()
  const t = useTranslations('GroupForm')
  const form = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: group
      ? {
          name: group.name,
          information: group.information ?? '',
          currency: group.currency ?? '',
          currencyCode: group.currencyCode ?? '',
          participants: group.participants,
        }
      : {
          name: '',
          information: '',
          currency: '',
          currencyCode: defaultCurrencyCode, // TODO: derive from the locale when not configured
          participants: [
            { name: t('Participants.John') },
            { name: t('Participants.Jane') },
            { name: t('Participants.Jack') },
          ],
        },
  })
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'participants',
    keyName: 'key',
  })
  const sendEvent = useAnalytics()
  const budgetId = useId()
  const saving = useRef(false)
  const [budgetDrafts, setBudgetDrafts] = useState<
    Record<string, string | null>
  >({})
  const [budgetError, setBudgetError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const currencySymbol = form.watch('currency')
  const currencyCode = form.watch('currencyCode')
  const targetCurrency = getCurrencyFromGroup({
    currency: currencySymbol,
    currencyCode: currencyCode ?? null,
  })
  const savedCurrency = group && getCurrencyFromGroup(group)
  const targetIdentity = targetCurrency.code
    ? `code:${targetCurrency.code}`
    : `symbol:${currencySymbol}`
  const savedIdentity = savedCurrency?.code
    ? `code:${savedCurrency.code}`
    : `symbol:${group?.currency}`
  const savedBudget = group?.monthlyBudgetMinor
  const requiresChoice = savedBudget != null && targetIdentity !== savedIdentity
  const budgetDraft = budgetDrafts[targetIdentity]
  const budgetText =
    budgetDraft === undefined && savedBudget != null && !requiresChoice
      ? formatAmountAsDecimal(savedBudget, targetCurrency)
      : (budgetDraft ?? '')
  const { isSubmitting } = form.formState

  const [activeUser, setActiveUser] = useState<string | null>(null)
  useEffect(() => {
    if (activeUser === null) {
      const currentActiveUser =
        fields.find(
          (f) => f.id === localStorage.getItem(`${group?.id}-activeUser`),
        )?.name || t('Settings.ActiveUserField.none')
      setActiveUser(currentActiveUser)
    }
  }, [t, activeUser, fields, group?.id])

  const updateActiveUser = () => {
    if (!activeUser) return
    if (group?.id) {
      const participant = group.participants.find((p) => p.name === activeUser)
      if (participant?.id) {
        localStorage.setItem(`${group.id}-activeUser`, participant.id)
      } else {
        localStorage.setItem(`${group.id}-activeUser`, activeUser)
      }
    } else {
      localStorage.setItem('newGroup-activeUser', activeUser)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(async (values) => {
          if (saving.current) return
          setBudgetError('')
          setSaveError('')
          setSaved(false)
          if (group && requiresChoice && budgetDraft === undefined) {
            setBudgetError(t('MonthlyBudget.currencyChange'))
            return
          }
          if (group && typeof budgetDraft === 'string') {
            try {
              parseMonthlyBudget(budgetDraft, targetCurrency)
            } catch (error) {
              if (!(error instanceof RangeError)) throw error
              setBudgetError(
                t('MonthlyBudget.invalid', {
                  digits: targetCurrency.decimal_digits,
                }),
              )
              return
            }
          }

          if (group) {
            sendEvent(
              { event: 'group: update', props: {} },
              `/groups/${group.id}/edit`,
            )
          } else {
            sendEvent({ event: 'group: create', props: {} }, '/groups')
          }
          saving.current = true
          try {
            await onSubmit(
              values,
              group?.participants.find((p) => p.name === activeUser)?.id ??
                undefined,
              group ? budgetDraft : undefined,
            )
            if (group) {
              setBudgetDrafts({})
              setSaved(true)
            }
          } catch (error) {
            if (!group) throw error
            const code =
              error instanceof TRPCClientError ? error.data?.code : undefined
            setSaveError(
              t(
                code === 'CONFLICT'
                  ? 'MonthlyBudget.conflict'
                  : code === 'BAD_REQUEST'
                    ? 'MonthlyBudget.rejected'
                    : 'MonthlyBudget.saveError',
              ),
            )
          } finally {
            saving.current = false
          }
        })}
      >
        <Card className="mb-4">
          <CardHeader>
            <CardTitle>{t('title')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('NameField.label')}</FormLabel>
                  <FormControl>
                    <Input
                      className="text-base"
                      placeholder={t('NameField.placeholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {t('NameField.description')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currencyCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('CurrencyCodeField.label')}</FormLabel>
                  <CurrencySelector
                    currencies={defaultCurrencyList(
                      locale as Locale,
                      t('CurrencyCodeField.customOption'),
                    )}
                    defaultValue={form.watch(field.name) ?? ''}
                    onValueChange={(newCurrency) => {
                      setBudgetError('')
                      field.onChange(newCurrency)
                      const currency = getCurrency(newCurrency)
                      if (
                        currency.code.length ||
                        form.getFieldState('currency').isTouched
                      )
                        form.setValue('currency', currency.symbol, {
                          shouldValidate: true,
                          shouldTouch: true,
                          shouldDirty: true,
                        })
                    }}
                    isLoading={false}
                  />
                  <FormDescription>
                    {t(
                      group
                        ? 'CurrencyCodeField.editDescription'
                        : 'CurrencyCodeField.createDescription',
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem hidden={!!form.watch('currencyCode')?.length}>
                  <FormLabel>{t('CurrencyField.label')}</FormLabel>
                  <FormControl>
                    <Input
                      className="text-base"
                      placeholder={t('CurrencyField.placeholder')}
                      max={5}
                      {...field}
                      onChange={(event) => {
                        setBudgetError('')
                        field.onChange(event)
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    {t('CurrencyField.description')}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {group && (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor={budgetId}>
                  {t('MonthlyBudget.label', {
                    currency:
                      targetCurrency.code ||
                      currencySymbol ||
                      t('CurrencyCodeField.customOption'),
                  })}
                </Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id={budgetId}
                    className="max-w-xs text-base"
                    inputMode="decimal"
                    value={budgetText}
                    disabled={isSubmitting}
                    aria-invalid={!!budgetError}
                    aria-describedby={`${budgetId}-help${requiresChoice ? ` ${budgetId}-choice` : ''}${budgetError ? ` ${budgetId}-error` : ''}`}
                    onChange={(event) => {
                      const text = event.target.value
                      setBudgetDrafts((drafts) => ({
                        ...drafts,
                        [targetIdentity]: text,
                      }))
                      setBudgetError('')
                      setSaved(false)
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      isSubmitting ||
                      budgetDraft === null ||
                      (savedBudget == null && budgetDraft === undefined)
                    }
                    onClick={() => {
                      setBudgetDrafts((drafts) => ({
                        ...drafts,
                        [targetIdentity]: null,
                      }))
                      setBudgetError('')
                      setSaved(false)
                    }}
                  >
                    {t('MonthlyBudget.clear')}
                  </Button>
                </div>
                <p
                  id={`${budgetId}-help`}
                  className="text-sm text-muted-foreground"
                >
                  {t('MonthlyBudget.help', {
                    digits: targetCurrency.decimal_digits,
                  })}
                </p>
                {requiresChoice && (
                  <p id={`${budgetId}-choice`} className="text-sm font-medium">
                    {t('MonthlyBudget.currencyChange')}
                  </p>
                )}
                {budgetDraft === null && (
                  <p role="status" className="text-sm">
                    {t('MonthlyBudget.pendingClear')}
                  </p>
                )}
                {budgetError && (
                  <p
                    id={`${budgetId}-error`}
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {budgetError}
                  </p>
                )}
              </div>
            )}

            <div className="col-span-2">
              <FormField
                control={form.control}
                name="information"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('InformationField.label')}</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={2}
                        className="text-base"
                        maxLength={GROUP_INFORMATION_MAX}
                        {...field}
                        placeholder={t('InformationField.placeholder')}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle>{t('Participants.title')}</CardTitle>
            <CardDescription>{t('Participants.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {fields.map((item, index) => (
                <li key={item.key}>
                  <FormField
                    control={form.control}
                    name={`participants.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">
                          Participant #{index + 1}
                        </FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input
                              className="text-base"
                              {...field}
                              placeholder={t('Participants.new')}
                            />
                            {item.id &&
                            protectedParticipantIds.includes(item.id) ? (
                              <HoverCard>
                                <HoverCardTrigger>
                                  <Button
                                    variant="ghost"
                                    className="text-destructive-"
                                    type="button"
                                    size="icon"
                                    disabled
                                  >
                                    <Trash2 className="w-4 h-4 text-destructive opacity-50" />
                                  </Button>
                                </HoverCardTrigger>
                                <HoverCardContent
                                  align="end"
                                  className="text-sm"
                                >
                                  {t('Participants.protectedParticipant')}
                                </HoverCardContent>
                              </HoverCard>
                            ) : (
                              <Button
                                variant="ghost"
                                className="text-destructive"
                                onClick={() => remove(index)}
                                type="button"
                                size="icon"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button
              variant="secondary"
              onClick={() => {
                append({ name: '' })
              }}
              type="button"
            >
              {t('Participants.add')}
            </Button>
          </CardFooter>
        </Card>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle>{t('Settings.title')}</CardTitle>
            <CardDescription>{t('Settings.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {activeUser !== null && (
                <FormItem>
                  <FormLabel>{t('Settings.ActiveUserField.label')}</FormLabel>
                  <FormControl>
                    <Select
                      onValueChange={(value) => {
                        setActiveUser(value)
                      }}
                      defaultValue={activeUser}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t(
                            'Settings.ActiveUserField.placeholder',
                          )}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {[
                          { name: t('Settings.ActiveUserField.none') },
                          ...form.watch('participants'),
                        ]
                          .filter((item) => item.name.length > 0)
                          .map(({ name }) => (
                            <SelectItem key={name} value={name}>
                              {name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormDescription>
                    {t('Settings.ActiveUserField.description')}
                  </FormDescription>
                </FormItem>
              )}
            </div>
          </CardContent>
        </Card>
        <div className="flex mt-4 gap-2">
          <SubmitButton
            loadingContent={t(group ? 'Settings.saving' : 'Settings.creating')}
            onClick={updateActiveUser}
          >
            <Save className="w-4 h-4 mr-2" />{' '}
            {t(group ? 'Settings.save' : 'Settings.create')}
          </SubmitButton>
          {!group && (
            <Button variant="ghost" asChild>
              <Link href="/groups">{t('Settings.cancel')}</Link>
            </Button>
          )}
        </div>

        {saveError && (
          <Alert variant="destructive" className="mt-4">
            <AlertDescription>{saveError}</AlertDescription>
          </Alert>
        )}
        {saved && (
          <p role="status" className="mt-2 text-sm">
            {t('MonthlyBudget.saved')}
          </p>
        )}

        {enableGroupDeletion && group && !group.deleteAt && (
          <Card className="mt-8 border-red-700">
            <CardHeader>
              <CardTitle className="text-red-700">
                {t('Delete.title')}
              </CardTitle>
              <CardDescription>{t('Delete.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteGroupButton group={group} />
            </CardContent>
          </Card>
        )}
      </form>
    </Form>
  )
}
