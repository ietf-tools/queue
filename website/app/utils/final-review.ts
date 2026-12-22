import type { DateTime } from "luxon"
import type { h } from 'vue'
import { clusterFinalReviewPathBuilder, clusterNumberPathBuilder } from './url'

export const makeDomId = (name: string): string => `${name}`

export const finalReviewDraftClusterPathBuilder = (clusterNumber: number, linkToClusterFinalReview: boolean) =>
  linkToClusterFinalReview
    ? clusterFinalReviewPathBuilder(clusterNumber)
    : clusterNumberPathBuilder(clusterNumber)

export type ApprovalLogMessages = NonNullable<QueueCommonItem['approvalLogMessages']>
export type RenderableApprovalLogMessage = (ApprovalLogMessages[number] & {
  logMessageComponent: ReturnType<typeof h>
  time?: DateTime
  timeAgo?: string | null
})

export type FinalReviewDraft = QueueCommonItem & {
  generatedAt?: DateTime
  renderableApprovalLogMessages?: RenderableApprovalLogMessage[]
}
