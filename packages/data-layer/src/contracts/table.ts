import * as v from 'valibot'

export const TableSortDirectionSchema = v.picklist(['asc', 'desc'] as const)

export const TablePaginationInputSchema = v.object({
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const TablePageInfoSchema = v.object({
  limit: v.number(),
  offset: v.number(),
  total: v.number(),
  hasMore: v.boolean(),
})

export const parseTablePageInfo = v.parser(TablePageInfoSchema)

export type TableSortDirection = v.InferOutput<typeof TableSortDirectionSchema>
export type TablePaginationInput = v.InferOutput<typeof TablePaginationInputSchema>
export type TablePageInfo = v.InferOutput<typeof TablePageInfoSchema>
