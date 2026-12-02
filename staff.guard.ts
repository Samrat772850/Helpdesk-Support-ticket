import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StaffGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const configuredKey = this.configService.get<string>('STAFF_API_KEY');
    if (!configuredKey) {
      throw new InternalServerErrorException(
        'STAFF_API_KEY is not configured. Add it to the backend .env file.',
      );
    }

    const request = context.switchToHttp().getRequest();
    const suppliedKey = request.headers['x-staff-key'];

    if (typeof suppliedKey !== 'string' || suppliedKey !== configuredKey) {
      throw new ForbiddenException('Staff access required');
    }

    return true;
  }
}
