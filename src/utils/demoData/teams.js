// src/utils/demoData/teams.js
// Deterministic mock team data with skills, capacity, timezone, and availability windows.

const members = [
  {
    id: "u_alex",
    name: "Alex Chen",
    role: "Analyst",
    skills: ["excel", "valuation", "python", "etl"],
    capacityHoursPerWeek: 32,
    timezone: "America/Los_Angeles",
    availability: [
      { day: "Mon", start: "09:00", end: "17:00" },
      { day: "Tue", start: "09:00", end: "17:00" },
      { day: "Wed", start: "09:00", end: "17:00" },
      { day: "Thu", start: "09:00", end: "17:00" },
    ],
  },
  {
    id: "u_bianca",
    name: "Bianca Patel",
    role: "PM",
    skills: ["planning", "coordination", "reporting", "stakeholder"],
    capacityHoursPerWeek: 24,
    timezone: "America/Denver",
    availability: [
      { day: "Mon", start: "10:00", end: "16:00" },
      { day: "Tue", start: "10:00", end: "16:00" },
      { day: "Thu", start: "10:00", end: "16:00" },
      { day: "Fri", start: "10:00", end: "16:00" },
    ],
  },
  {
    id: "u_carlos",
    name: "Carlos Diaz",
    role: "Engineer",
    skills: ["react", "node", "api", "integration"],
    capacityHoursPerWeek: 40,
    timezone: "America/New_York",
    availability: [
      { day: "Mon", start: "08:00", end: "17:00" },
      { day: "Tue", start: "08:00", end: "17:00" },
      { day: "Wed", start: "08:00", end: "17:00" },
      { day: "Thu", start: "08:00", end: "17:00" },
      { day: "Fri", start: "08:00", end: "15:00" },
    ],
  },
  {
    id: "u_dina",
    name: "Dina Kowalski",
    role: "Data Scientist",
    skills: ["python", "ml", "forecasting", "visualization"],
    capacityHoursPerWeek: 28,
    timezone: "Europe/London",
    availability: [
      { day: "Mon", start: "09:00", end: "17:00" },
      { day: "Tue", start: "09:00", end: "17:00" },
      { day: "Wed", start: "09:00", end: "15:00" },
      { day: "Fri", start: "09:00", end: "13:00" },
    ],
  },
  {
    id: "u_eli",
    name: "Eli Goldberg",
    role: "Ops",
    skills: ["ops", "compliance", "documentation", "qa"],
    capacityHoursPerWeek: 20,
    timezone: "America/Chicago",
    availability: [
      { day: "Tue", start: "09:00", end: "17:00" },
      { day: "Wed", start: "09:00", end: "17:00" },
      { day: "Thu", start: "09:00", end: "17:00" },
    ],
  },
];

export function getDemoTeam() {
  return members.slice();
}

export default {
  getDemoTeam,
  members,
};
