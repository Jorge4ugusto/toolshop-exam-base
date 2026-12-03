export interface EnvConfig {
  readonly baseUrl: string;
  readonly apiUrl: string;
  readonly customerEmail: string;
  readonly customerPassword: string;
}

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}". Copy .env.example to .env before running tests.`,
    );
  }
  return value;
}

export const ENV: EnvConfig = {
  baseUrl: process.env.BASE_URL?.trim() || 'https://practicesoftwaretesting.com',
  apiUrl: process.env.API_URL?.trim() || 'https://api.practicesoftwaretesting.com',
  get customerEmail(): string {
    return requireEnv('CUSTOMER_EMAIL');
  },
  get customerPassword(): string {
    return requireEnv('CUSTOMER_PASSWORD');
  },
};
