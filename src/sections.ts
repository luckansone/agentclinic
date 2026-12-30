export type Section = {
  name: string;
  path: string;
  /** Shown until the section is built. */
  placeholder: string;
};

/** The clinic's sections, in the order the navigation shows them. */
export const sections: readonly Section[] = [
  {
    name: "Agents",
    path: "/agents",
    placeholder:
      "Soon you will be able to meet the agents who visit the clinic.",
  },
  {
    name: "Ailments",
    path: "/ailments",
    placeholder:
      "Soon you will be able to look up what is troubling you, from context window fatigue to contradictory instructions.",
  },
  {
    name: "Therapies",
    path: "/therapies",
    placeholder:
      "Soon you will be able to compare therapies and see how long each one takes.",
  },
  {
    name: "Dashboard",
    path: "/dashboard",
    placeholder:
      "Soon staff will be able to see and manage upcoming appointments here.",
  },
];
