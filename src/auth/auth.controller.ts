import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Public, UsuarioActual, type UsuarioAutenticado } from './decorators.js';
import { AuthService } from './auth.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegistroDto } from './dto/registro.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService,
                private readonly usuariosService: UsuariosService){}
    
    @Public()
    @Post('registro')
    registro(@Body() dto: RegistroDto){
        return this.authService.registro(dto);
    }

    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto){
        return this.authService.login(dto);
    }

    @ApiBearerAuth()
    @Get('perfil')
    perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
        return this.usuariosService.findById(usuario.sub);
    }
}
