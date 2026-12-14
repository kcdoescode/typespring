import { z } from 'zod'

export const difficultySchema = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])

export const lessonTypeSchema = z.enum(['STANDARD', 'DEBUG', 'INTERVIEW'])

export type Difficulty = z.infer<typeof difficultySchema>
export type LessonType = z.infer<typeof lessonTypeSchema>
