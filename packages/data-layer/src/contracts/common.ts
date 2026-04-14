import * as v from 'valibot'

export const UuidSchema = v.pipe(v.string(), v.uuid())
export const OptionalNullableTextSchema = v.optional(v.nullable(v.string()))
