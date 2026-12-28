import { ArgumentsHost, BadRequestException, HttpStatus } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  const createMockHost = () => {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ url: '/cities', method: 'POST' }),
      }),
    } as unknown as ArgumentsHost;

    return { host, status, json };
  };

  it('maps Prisma P2002 error to 409 RESOURCE_ALREADY_EXISTS', () => {
    const { host, status, json } = createMockHost();
    filter.catch({ code: 'P2002', meta: { target: ['name'] }, message: 'Unique' }, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 409,
        errorCode: 'RESOURCE_ALREADY_EXISTS',
      }),
    );
  });

  it('maps Prisma P2025 error to 404 RESOURCE_NOT_FOUND', () => {
    const { host, status, json } = createMockHost();
    filter.catch({ code: 'P2025', message: 'Not found' }, host);

    expect(status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        errorCode: 'RESOURCE_NOT_FOUND',
      }),
    );
  });

  it('maps ValidationPipe BadRequestException to 400 VALIDATION_ERROR', () => {
    const { host, status, json } = createMockHost();
    filter.catch(new BadRequestException(['property extra should not exist']), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        errorCode: 'VALIDATION_ERROR',
        details: ['property extra should not exist'],
      }),
    );
  });
});
