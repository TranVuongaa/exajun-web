// Design specimens transcribed from the reference, not connected fleet telemetry.
export type Robot = {
  id: string;
  type: "Humanoid" | "Robotic Arm" | "AGV / AMR";
  status: "Online" | "Warning" | "Offline";
  location: string;
  uptime: string;
};

export const robots: Robot[] = [
  {
    id: "R-001",
    type: "Humanoid",
    status: "Online",
    location: "Line A",
    uptime: "98.5%",
  },
  {
    id: "R-002",
    type: "Robotic Arm",
    status: "Online",
    location: "Line B",
    uptime: "97.2%",
  },
  {
    id: "R-003",
    type: "AGV / AMR",
    status: "Warning",
    location: "Warehouse",
    uptime: "93.1%",
  },
  {
    id: "R-004",
    type: "Humanoid",
    status: "Offline",
    location: "Line C",
    uptime: "0%",
  },
];

export const fleet = [
  { name: "Humanoid", units: 8, art: "humanoid" },
  { name: "Robotic Arm", units: 10, art: "arm" },
  { name: "AGV / AMR", units: 6, art: "vehicle" },
] as const;

export const initialAlerts = [
  {
    id: "servo",
    title: "Servo Overload Detected",
    robot: "R-003",
    time: "2 min ago",
    tone: "danger",
  },
  {
    id: "maintenance",
    title: "Maintenance Due",
    robot: "R-007",
    time: "1h ago",
    tone: "info",
  },
  {
    id: "task",
    title: "Task Completed",
    robot: "R-012",
    time: "2h ago",
    tone: "info",
  },
] as const;

export const palette = [
  ["Primary", "#FFFFFF", "foreground"],
  ["Secondary", "#A6A9B2", "secondary"],
  ["Muted", "#687280", "muted"],
  ["Surface", "#1A1B1F", "surface"],
  ["Border", "#2F3238", "border"],
  ["Accent", "#886DFF", "accent"],
  ["Success", "#22C55E", "success"],
  ["Warning", "#F59E0B", "warning"],
  ["Danger", "#EF4444", "danger"],
  ["Info", "#3B82F6", "info"],
] as const;

export type Period = "Day" | "Week" | "Month";
export const performance: Record<
  Period,
  { efficiency: number[]; uptime: number[]; labels: string[] }
> = {
  Day: {
    efficiency: [
      44, 54, 61, 70, 77, 76, 70, 76, 91, 95, 94, 96, 98.2, 92, 87, 85, 102,
      111, 120,
    ],
    uptime: [
      27, 36, 46, 50, 56, 53, 58, 69, 79, 72, 78, 89, 98.2, 89, 87, 91, 88, 88,
      94,
    ],
    labels: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"],
  },
  Week: {
    efficiency: [
      74, 81, 79, 87, 84, 93, 95, 91, 98, 96, 99, 101, 98.2, 103, 108, 104, 112,
      109, 118,
    ],
    uptime: [
      58, 64, 61, 72, 68, 76, 83, 79, 88, 84, 90, 87, 98.2, 93, 91, 96, 92, 94,
      97,
    ],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sun"],
  },
  Month: {
    efficiency: [
      52, 59, 64, 61, 73, 79, 76, 83, 85, 90, 86, 93, 98.2, 97, 104, 101, 109,
      113, 117,
    ],
    uptime: [
      37, 43, 41, 51, 57, 53, 65, 68, 64, 76, 79, 75, 98.2, 87, 82, 89, 87, 94,
      96,
    ],
    labels: ["01 Dec", "06 Dec", "11 Dec", "16 Dec", "21 Dec", "31 Dec"],
  },
};
