import { z } from 'zod'

export const difficultySchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])

export type Difficulty = z.infer<typeof difficultySchema>
