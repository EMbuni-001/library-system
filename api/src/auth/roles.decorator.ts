import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

// Attach allowed roles metadata to route handlers or controllers
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
