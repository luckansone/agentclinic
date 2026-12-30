const defaultPort = 3000;
const highestPort = 65535;

export function readPort(value: string | undefined): number {
  if (value === undefined) return defaultPort;

  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > highestPort) {
    throw new Error(
      `PORT must be a whole number from 1 to ${highestPort}, but it is "${value}".`,
    );
  }
  return port;
}
