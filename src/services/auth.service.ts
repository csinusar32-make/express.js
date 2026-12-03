import bcrypt from 'bcryptjs';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { createAccessToken, TOKEN_LIFETIME_SECONDS } from '../auth/jwt';
import { DomainError } from '../errors/domain.error';
import { UserRepository } from '../repositories/user.repository';

export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  public async login(
    email: string,
    password: string
  ): Promise<{ accessToken: string; expiresIn: number; user: AuthenticatedUser }> {
    const usuario = await this.userRepository.findByEmail(email.trim().toLowerCase());
    const passwordCoincide =
      usuario?.passwordHash !== null &&
      usuario?.passwordHash !== undefined &&
      (await bcrypt.compare(password, usuario.passwordHash));

    if (!usuario || !usuario.activo || !passwordCoincide) {
      throw new DomainError('UNAUTHORIZED', 'Correo o contraseña incorrectos.');
    }

    const authenticatedUser: AuthenticatedUser = {
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol
    };

    return {
      accessToken: createAccessToken(authenticatedUser),
      expiresIn: TOKEN_LIFETIME_SECONDS,
      user: authenticatedUser
    };
  }
}
