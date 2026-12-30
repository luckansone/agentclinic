const oldestVersion = 26;

/** On an older version the database would crash without any message. */
export function checkNodeVersion(version: string): void {
  if (Number.parseInt(version, 10) < oldestVersion) {
    throw new Error(
      `AgentClinic needs Node.js ${oldestVersion} or newer, but this is ${version}. With nvm, run "nvm use" in the project folder.`,
    );
  }
}
