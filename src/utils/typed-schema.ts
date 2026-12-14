import type { TypedSchema, TypedSchemaError } from 'vee-validate'
import type { z } from 'zod'

// @vee-validate/zod 4.x only supports Zod 3, and vee-validate 5 (still in beta) takes
// Standard Schema directly: drop this adapter once it's stable
export const toTypedSchema = <TSchema extends z.ZodType>(
  schema: TSchema
): TypedSchema<z.input<TSchema>, z.output<TSchema>> => ({
  __type: 'VVTypedSchema',
  parse: async (
    values
  ): Promise<{ value?: z.output<TSchema>; errors: TypedSchemaError[] }> => {
    const result = await schema.safeParseAsync(values)
    if (result.success) return { value: result.data, errors: [] }

    const errors = new Map<string, TypedSchemaError>()
    for (const issue of result.error.issues) {
      const path = issue.path.join('.')
      const error = errors.get(path) ?? { path, errors: [] }
      error.errors.push(issue.message)
      errors.set(path, error)
    }
    return { errors: [...errors.values()] }
  }
})
