import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export interface UsuarioAutenticado {
    sub: number;
    rol: Rol;
}

export const IS_PUBLIC = 'isPublic';
export const ROLES = 'roles';

export const Public = () => SetMetadata(IS_PUBLIC, true);

export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);

export const UsuarioActual = createParamDecorator(
    (_data: unknown, contexto: ExecutionContext): UsuarioAutenticado => {
        const request = contexto.switchToHttp().getRequest();
        return request.usuario;
    },
);
