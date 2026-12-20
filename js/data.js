// Sample players. The numbers are made up for this demo.
export const players = [
  {
    id: "kumar",
    name: "B Kumar",
    country: "IND",
    role: "pacer",
    points: 91,
    credits: 9,
    selectedBy: 90,
    photo: "bhuvneshwar-kumar.webp",
  },
  { id: "rahul", name: "KL Rahul", country: "IND", role: "batter", points: 64, credits: 9.5, selectedBy: 82 },
  { id: "klaasen", name: "H Klaasen", country: "SA", role: "keeper", points: 35, credits: 9, selectedBy: 71 },
  {
    id: "samson",
    name: "S Samson",
    country: "IND",
    role: "keeper",
    points: 29,
    credits: 7.5,
    selectedBy: 58,
  },
  {
    id: "jadeja",
    name: "R Jadeja",
    country: "IND",
    role: "all-rounder",
    points: 77,
    credits: 9,
    selectedBy: 76,
  },
  {
    id: "jansen",
    name: "M Jansen",
    country: "SA",
    role: "all-rounder",
    points: 48,
    credits: 8.5,
    selectedBy: 44,
  },
  { id: "chahal", name: "Y Chahal", country: "IND", role: "spinner", points: 52, credits: 8, selectedBy: 39 },
  {
    id: "maharaj",
    name: "K Maharaj",
    country: "SA",
    role: "spinner",
    points: 41,
    credits: 8,
    selectedBy: 33,
  },
  { id: "rabada", name: "K Rabada", country: "SA", role: "pacer", points: 58, credits: 9, selectedBy: 61 },
  { id: "miller", name: "D Miller", country: "SA", role: "batter", points: 38, credits: 8.5, selectedBy: 47 },
];

export const roles = {
  pacer: { label: "Pacer", icon: "fast-ball.svg" },
  spinner: { label: "Spinner", icon: "spin-ball.svg" },
  batter: { label: "Batter", icon: "batter.svg" },
  keeper: { label: "Keeper", icon: "wicket-keeper.svg" },
  "all-rounder": { label: "All-rounder", icon: "all-rounder.svg" },
};

export const findPlayer = (id) => players.find((p) => p.id === id);
