export const Role = {
  ADMIN: 'ADMIN',
  GURU: 'GURU',
} as const;

export type Role = (typeof Role)[keyof typeof Role];
