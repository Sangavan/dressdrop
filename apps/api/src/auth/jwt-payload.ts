import type { Role } from '../generated/prisma/client.js';

export interface JwtPayload {
  sub: string; // the user's id
  role: Role; // CUSTOMER | STAFF | OWNER
}
