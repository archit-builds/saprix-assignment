import { ValidationPipe } from '@nestjs/common';

/**
 * Global request validation. Unknown properties (e.g. ?hospitalId=...) are
 * rejected with 400 instead of being silently ignored.
 */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
