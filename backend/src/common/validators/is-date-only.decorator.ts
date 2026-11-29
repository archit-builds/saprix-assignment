import { registerDecorator, ValidationOptions } from 'class-validator';
import { isValidDateOnly } from '../utils/date-range';

/** Validates a real calendar date in YYYY-MM-DD format (e.g. rejects 2025-02-30). */
export function IsDateOnly(options?: ValidationOptions): PropertyDecorator {
  return (target: object, propertyName: string | symbol) => {
    registerDecorator({
      name: 'isDateOnly',
      target: target.constructor,
      propertyName: propertyName.toString(),
      options: {
        message: `$property must be a valid date in YYYY-MM-DD format`,
        ...options,
      },
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && isValidDateOnly(value),
      },
    });
  };
}
