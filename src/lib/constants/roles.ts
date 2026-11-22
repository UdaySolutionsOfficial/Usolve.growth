export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  GROWTH_ASSOCIATE: 'growth_associate',
} as const;

export const ROLE_LABELS: Record<string, string> = {
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.GROWTH_ASSOCIATE]: 'Growth Associate',
};

export const ROLE_HOME_ROUTES: Record<string, string> = {
  [ROLES.SUPER_ADMIN]: '/admin',
  [ROLES.GROWTH_ASSOCIATE]: '/portal',
};
