import { ROLES_USUARIO, esRolUsuario } from '../models/user.model';

export const USER_ROLES = ROLES_USUARIO;

export type UserRole = (typeof USER_ROLES)[number];

export const isUserRole = esRolUsuario;
