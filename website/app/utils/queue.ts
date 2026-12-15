import { DateTime } from 'luxon'
import { finalReviewPathBuilder } from './url'
import {
  type BlockingReason,
  type LabelCommon,
  type QueueCommonItem,
  type ThemeColorCommon
} from './validators'
import { Anchor, BaseBadge, Icon, TimeStamp } from '#components'

export const calculateEnqueuedAtData = (enqueuedAtJSDate: Date) => {
  const enqueuedAt = DateTime.fromJSDate(enqueuedAtJSDate)
  const now = DateTime.now()
  const diffInDays = now.diff(enqueuedAt, 'days').days
  const weeksInQueue = Math.floor((diffInDays / 7) * 2) / 2 // Floor to nearest 0.5
  return { enqueuedAt, diffInDays, weeksInQueue }
}

export const renderEnqueuedAt = ({
  enqueuedAt,
  weeksInQueue
}: ReturnType<typeof calculateEnqueuedAtData>) => {
  return h('div', { class: 'text-xs' }, [
    h('div', enqueuedAt.toISODate() ?? ''),
    h('div', `(${weeksInQueue} week${weeksInQueue !== 1 ? 's' : ''})`)
  ])
}

type AssignmentByRole = NonNullable<QueueCommonItem['assignmentsByRoles']>[number]

type RenderAssignmentsByRolesProps = {
  assignmentsByRoles: QueueCommonItem['assignmentsByRoles']
  pendingActivities: QueueCommonItem['pendingActivities']
  ianaStatus: QueueCommonItem['ianaStatus']
  actionholderSet: QueueCommonItem['actionholderSet']
  finalReviewStartedAtIso?: QueueCommonItem['finalReviewStartedAtIso']
  hideLinkDetails: boolean
  linkFinalReviewsBy:
    | { type: 'RFC_NUMBER'; rfcNumber: number }
    | { type: 'DRAFTNAME'; draftName: string }
}

export const renderAssignmentsByRoles = ({
  assignmentsByRoles,
  pendingActivities,
  ianaStatus,
  actionholderSet,
  finalReviewStartedAtIso,
  hideLinkDetails,
  linkFinalReviewsBy
}: RenderAssignmentsByRolesProps) => {
  if (!assignmentsByRoles) {
    return
  }

  const assignmentsByRolesFiltered = assignmentsByRoles.filter((assignmentsByRole) => {
    // Filter per https://github.com/ietf-tools/queue/issues/13#issuecomment-4027164633
    switch (assignmentsByRole.role) {
      case 'publisher':
        return false
    }
    return true
  })

  // See https://github.com/ietf-tools/queue/issues/13#issue-4018981455
  const editorRoles: AssignmentByRole['role'][] = [
    'first_editor',
    'second_editor',
    'final_review_editor'
  ]

  const isBlocked = assignmentsByRolesFiltered.some(
    (assignmentByRole) => assignmentByRole.role === 'blocked'
  )

  // A block withdraws the final_review_editor assignment, so the block alone would
  // hide that the document is in Final Review.
  const isBlockedInFinalReview =
    isBlocked &&
    Boolean(finalReviewStartedAtIso) &&
    !assignmentsByRoles.some(
      (assignmentsByRole) => assignmentsByRole.role === 'final_review_editor'
    )

  const finalReviewHref =
    linkFinalReviewsBy.type === 'RFC_NUMBER'
      ? rfcFinalReviewPathBuilder(linkFinalReviewsBy.rfcNumber)
      : finalReviewPathBuilder(linkFinalReviewsBy.draftName)

  const finalReviewLink = () =>
    h(Anchor, { href: finalReviewHref, title: 'Final Review details' }, () =>
      h(BaseBadge, { color: getRoleColor('final_review_editor') }, () => [
        'In Final Review',
        h(Icon, { name: 'heroicons:chevron-right', class: 'h-3 w-3 ml-0.5' })
      ])
    )

  // https://github.com/ietf-tools/queue/issues/29#issuecomment-4144104259
  const isIANAHold =
    Boolean(ianaStatus?.slug === 'not_completed') &&
    assignmentsByRoles.some((assignmentsByRole) => assignmentsByRole.role === 'first_editor')

  const openActionHolders = (actionholderSet ?? [])
    .filter((actionHolder) => !actionHolder.completedIso)
    .map((actionHolder) => actionHolder.body || actionHolder.person?.name)
    .filter(Boolean)
    .join(', ')

  const blockingReasonText = ({ reason }: BlockingReason): string =>
    reason.slug === 'actionholder_active' && openActionHolders
      ? `${reason.name} (${openActionHolders})`
      : reason.name

  const humanFriendlyRole = (assignmentByRole: AssignmentByRole): string => {
    if (assignmentByRole.role === 'blocked') {
      const reasons = (assignmentByRole.blockingReasons ?? []).map(blockingReasonText).join(', ')
      return reasons ? `blocked: ${reasons}` : 'blocked'
    }
    if (assignmentByRole.role === 'final_review_editor') {
      return 'In Final Review'
    }
    const roleName = assignmentByRole.roleName ?? assignmentByRole.role.replace(/_/g, ' ')
    return isBlocked ? `Assigned (${roleName})` : `In Progress (${roleName})`
  }

  const slugToHumanReadable = (slug: string): string => {
    return slug.replace(/_/g, ' ')
  }

  return h('ul', { class: 'inline-flex flex-wrap items-center gap-1' }, [
    isIANAHold ? 'IANA hold' : undefined,
    isBlockedInFinalReview && hideLinkDetails !== true
      ? h('li', { class: 'inline-flex flex-wrap items-center gap-1' }, finalReviewLink())
      : undefined,
    !isBlocked && pendingActivities
      ? pendingActivities
          .filter((pendingActivity) => {
            // If both CURRENT and PENDING assignments are present, the queue should just show the CURRENT assignment.
            const isAlsoCurrent = assignmentsByRoles.some(
              (assignmentsByRole) => assignmentsByRole.role === pendingActivity.slug
            )

            return !isAlsoCurrent
          })
          .map((pendingActivity) => {
            return h(
              'li',
              { class: 'inline-flex flex-wrap items-center gap-1' },
              h(
                BaseBadge,
                {
                  color: editorRoles.includes(pendingActivity.slug) ? 'emerald' : 'green'
                },
                () => {
                  if (pendingActivity.name) {
                    return `${
                      NBSP // needs an NBSP for screenreaders whitespace between badge and this label
                    }Awaiting ${pendingActivity.name}`
                  }
                  return `${
                    NBSP // needs an NBSP for screenreaders whitespace between badge and this label
                  }Awaiting ${slugToHumanReadable(pendingActivity.slug)}`
                }
              )
            )
          })
      : undefined,
    ...assignmentsByRolesFiltered.map((assignmentByRole) => {
      const badge = h(BaseBadge, { color: getRoleColor(assignmentByRole.role) }, () =>
        humanFriendlyRole(assignmentByRole)
      )

      return h('li', { class: 'inline-flex flex-wrap items-center gap-1' }, [
        hideLinkDetails !== true && assignmentByRole.role === 'final_review_editor'
          ? finalReviewLink()
          : badge
      ])
    })
  ])
}

export const getRoleColor = (role: AssignmentByRole['role']): ThemeColorCommon => {
  switch (role) {
    case 'blocked':
      return 'red'
    case 'enqueuer':
      return 'yellow'
    case 'first_editor':
    case 'second_editor':
    case 'final_review_editor':
      return 'green'
    case 'formatting':
      return 'blue'
    case 'second_editor_editor':
    case 'publisher':
    case 'ref_checker':
      return 'gray'
  }
  assertNever(role)
}

export const sortIsoDateStrings = (
  aIsoDate: string | undefined,
  bIsoDate: string | undefined
): number => {
  if (aIsoDate === undefined && bIsoDate === undefined) {
    return 0
  }
  if (aIsoDate !== undefined && bIsoDate === undefined) {
    return -1
  }
  if (aIsoDate === undefined && bIsoDate !== undefined) {
    return 1
  }
  // this only exists to narrow types for TS benefit
  if (aIsoDate === undefined || bIsoDate === undefined) {
    throw Error('internal error: Expected undefined dates to be filtered by now')
  }
  const aDateTime = DateTime.fromISO(aIsoDate)
  const bDateTime = DateTime.fromISO(bIsoDate)
  return aDateTime.toMillis() - bDateTime.toMillis()
}

export const sortLabels = (
  aLabels: LabelCommon[] | undefined,
  bLabels: LabelCommon[] | undefined
): number => {
  if (aLabels === undefined && bLabels === undefined) {
    return 0
  }
  if (aLabels !== undefined && bLabels === undefined) {
    return -1
  }
  if (aLabels === undefined && bLabels !== undefined) {
    return 1
  }
  // this only exists to narrow types for TS benefit
  if (aLabels === undefined || bLabels === undefined) {
    throw Error('internal error: Expected undefined dates to be filtered by now')
  }

  /**
   * Custom `Label` stringify for use in String.localeCompare(), which:
   *  * presumably sorts better on strings of human language not JSON.stringify()-syntax-tech-babble
   *  * by manually stringifying Label we avoid JSON.stringify() key order instability affecting comparisons.
   *    ES2015/ES6 stabilises this slightly but still has 'insertion order' affecting 'key order' criteria,
   *    which seems a bad thing to rely on in a sort function.
   * So that's why it's a custom stringify
   */
  const labelToLocaleComparable = (label: LabelCommon) =>
    `${label.text} (${label.isComplexity}) [${label.isException}]`

  const aLabelsComparable = aLabels.map(labelToLocaleComparable).join('. ')
  const bLabelsComparable = bLabels.map(labelToLocaleComparable).join('. ')
  return aLabelsComparable.localeCompare(bLabelsComparable)
}

export const sortClusters = (
  aClusters: QueueCommonItem['clusters'],
  bClusters: QueueCommonItem['clusters']
): number => {
  if (aClusters === undefined && bClusters === undefined) {
    return 0
  }
  if (aClusters !== undefined && bClusters === undefined) {
    return -1
  }
  if (aClusters === undefined && bClusters !== undefined) {
    return 1
  }
  // this only exists to narrow types for TS benefit
  if (aClusters === undefined || bClusters === undefined) {
    throw Error('internal error: Expected undefined clusters to be filtered by now')
  }

  for (let i = 0; i < Math.min(aClusters.length, bClusters.length); i++) {
    const diff = (bClusters[i] ?? 0) - (aClusters[i] ?? 0)
    if (diff !== 0) {
      return diff
    }
  }
  return aClusters.length - bClusters.length
}

// Received documents first; within each group RFCs-to-be by RFC number, then drafts by name
export const sortClusterDocuments = (
  a: { name: string; rfcNumber?: number; isReceived?: boolean },
  b: { name: string; rfcNumber?: number; isReceived?: boolean }
): number => {
  const aReceived = a.isReceived !== false
  const bReceived = b.isReceived !== false
  if (aReceived !== bReceived) {
    return aReceived ? -1 : 1
  }
  if (a.rfcNumber !== undefined && b.rfcNumber !== undefined) {
    return a.rfcNumber - b.rfcNumber
  }
  if (a.rfcNumber !== undefined) {
    return -1
  }
  if (b.rfcNumber !== undefined) {
    return 1
  }
  return a.name.localeCompare(b.name)
}

export const renderIsoDateComponent = (isoDate?: string) => {
  if (!isoDate) {
    return
  }
  const dateTime = DateTime.fromISO(isoDate)
  const shortDate = dateTime.toLocaleString(DateTime.DATE_SHORT)
  return h('time', { datetime: isoDate }, shortDate)
}

export const renderIsoDateAsTooltipComponent = (isoDate?: string) => {
  if (!isoDate) {
    return
  }
  return h(TimeStamp, { dateTimeIso: isoDate, mode: 'SHORT_DATE' })
}
