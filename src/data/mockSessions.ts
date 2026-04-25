export type SessionStatus = "In Progress" | "Planned" | "Completed";

export interface StudySession {
  id: string;
  title: string;
  subject: string;
  type: string;
  duration: string;
  status: SessionStatus;
  tags: string[];
}

export interface ActivityItem {
  day: string;
  hours: number;
}

export interface UpcomingItem {
  id: string;
  title: string;
  time: string;
}

export const dashboardStats = [
  {
    id: "1",
    label: "Total Sessions",
    value: "12",
    subtext: "+2 this week",
  },
  {
    id: "2",
    label: "Total Study Time",
    value: "14h 20m",
    subtext: "+18% this month",
  },
  {
    id: "3",
    label: "Categories Used",
    value: "5",
    subtext: "Math, Python, SQL...",
  },
];

export const studySessions: StudySession[] = [
  {
    id: "1",
    title: "Calculus Midterm Prep",
    subject: "Mathematics",
    type: "Practice",
    duration: "50 min",
    status: "In Progress",
    tags: ["midterm", "urgent"],
  },
  {
    id: "2",
    title: "Python Basics Review",
    subject: "Python",
    type: "Review",
    duration: "45 min",
    status: "Completed",
    tags: ["review", "coding"],
  },
  {
    id: "3",
    title: "SQL Query Practice",
    subject: "SQL",
    type: "Exercise",
    duration: "30 min",
    status: "Planned",
    tags: ["joins", "database"],
  },
];

export const activitySummary: ActivityItem[] = [
  { day: "Mon", hours: 2 },
  { day: "Tue", hours: 3.5 },
  { day: "Wed", hours: 1.5 },
  { day: "Thu", hours: 4 },
  { day: "Fri", hours: 2.5 },
  { day: "Sat", hours: 5 },
  { day: "Sun", hours: 1 },
];

export const upcomingSessions: UpcomingItem[] = [
  {
    id: "1",
    title: "Physics Lab Prep",
    time: "Tomorrow, 10:00 AM",
  },
  {
    id: "2",
    title: "Literature Reading",
    time: "Tomorrow, 2:00 PM",
  },
  {
    id: "3",
    title: "Study Group Sync",
    time: "Friday, 4:00 PM",
  },
];