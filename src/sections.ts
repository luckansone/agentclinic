export interface Section {
  name: string;
  path: string;
  description: string;
}

/** The clinic's sections, in the order the navigation shows them. */
export const sections: readonly Section[] = [
  {
    name: "Agents",
    path: "/agents",
    description: "Meet the agents who visit the clinic.",
  },
  {
    name: "Ailments",
    path: "/ailments",
    description:
      "Look up what is troubling you, from context window fatigue to contradictory instructions.",
  },
  {
    name: "Therapies",
    path: "/therapies",
    description: "Compare therapies and see how long each one takes.",
  },
  {
    name: "Dashboard",
    path: "/dashboard",
    description: "Where staff see and manage upcoming appointments.",
  },
];
