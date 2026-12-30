export type Section = {
  name: string;
  path: string;
};

/** The clinic's sections, in the order the navigation shows them. */
export const sections: readonly Section[] = [
  { name: "Agents", path: "/agents" },
  { name: "Ailments", path: "/ailments" },
  { name: "Therapies", path: "/therapies" },
  { name: "Dashboard", path: "/dashboard" },
];
