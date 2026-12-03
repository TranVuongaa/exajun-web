// Local design-system sample data from the supplied visual reference. No live fleet connection.
export const robots = [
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
export const palette = [
  ["Primary", "#FFFFFF"],
  ["Secondary", "#A6A9B2"],
  ["Muted", "#687280"],
  ["Surface", "#1A1B1F"],
  ["Border", "#2F3238"],
  ["Accent", "#886DFF"],
  ["Success", "#22C55E"],
  ["Warning", "#F59E0B"],
  ["Danger", "#EF4444"],
  ["Info", "#3B82F6"],
];
export const initialAlerts = [
  {
    title: "Servo Overload Detected",
    robot: "R-003",
    time: "2 min ago",
    danger: true,
  },
  { title: "Maintenance Due", robot: "R-007", time: "1h ago", danger: false },
  { title: "Task Completed", robot: "R-012", time: "2h ago", danger: false },
];
