import { Transform } from 'class-transformer';

export const TransformToBoolean = () =>
  Transform(({ value }) => {
    if (value && typeof value !== 'boolean') {
      return value === 'true';
    }
    return value;
  });
