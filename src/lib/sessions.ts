import { supabase } from "./supabase";

export type SessionStatus = "planned" | "in_progress" | "completed";

export interface StudySession {
  id: string;
  user_id: string;
  title: string;
  category: string;
  duration: number;
  status: SessionStatus;
  description: string;
  tags: string[];
  goals: string[];
  created_at: string;
  updated_at: string;
}

export async function getSessions(): Promise<StudySession[]> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as StudySession[];
}

export async function getSessionById(id: string): Promise<StudySession> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data as StudySession;
}

export async function createSession(payload: {
  title: string;
  category: string;
  duration: number;
  status: SessionStatus;
  description: string;
  tags: string[];
  goals: string[];
}): Promise<StudySession> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Not logged in");

  const { data, error } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      ...payload,
    })
    .select()
    .single();

  if (error) throw error;

  return data as StudySession;
}

export async function updateSession(
  id: string,
  payload: Partial<{
    title: string;
    category: string;
    duration: number;
    status: SessionStatus;
    description: string;
    tags: string[];
    goals: string[];
  }>
): Promise<StudySession> {
  const { data, error } = await supabase
    .from("sessions")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data as StudySession;
}

export async function deleteSession(id: string): Promise<void> {
  const { error } = await supabase
    .from("sessions")
    .delete()
    .eq("id", id);

  if (error) throw error;
}