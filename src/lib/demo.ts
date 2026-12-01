import { authEnabled } from './supabase'

/** Demo content (sample data, fabricated cases, marketing sections) shows only while no real sign-in is configured. */
export const demoMode = !authEnabled
