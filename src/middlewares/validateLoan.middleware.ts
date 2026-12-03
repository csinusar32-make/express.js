import { NextFunction, Request, Response } from 'express';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';
import {
  camposPermitidos,
  esBigIntPositivo,
  esObjeto,
  esUuid,
  paginaLimiteDeQuery,
  responderErrorValidacion
} from './validation';

const esCreateLoanRequestDTO = (value: unknown): value is ICreateLoanRequestDTO => {
  if (!esObjeto(value)) {
    return false;
  }
  return (
    camposPermitidos(value, ['roomId', 'instructorId', 'numeroPc']) &&
    esUuid(value.roomId) &&
    esUuid(value.instructorId) &&
    typeof value.numeroPc === 'number' &&
    Number.isInteger(value.numeroPc)
  );
};

export const validateLoanPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!esCreateLoanRequestDTO(req.body)) {
    responderErrorValidacion(res, 'Datos del préstamo inválidos.');
    return;
  }
  next();
};

export const validateLoanIdParameter = (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void => {
  if (!esBigIntPositivo(req.params.id)) {
    responderErrorValidacion(
      res,
      'El identificador del préstamo debe ser un entero positivo.'
    );
    return;
  }
  next();
};

export const validateLoanSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const query = req.query as Record<string, unknown>;
  const roomIdValido = query.roomId === undefined || esUuid(query.roomId);
  const paginacionValida = paginaLimiteDeQuery(query) !== null;

  if (!roomIdValido || !paginacionValida) {
    responderErrorValidacion(
      res,
      'El filtro roomId debe ser un UUID válido y page/limit enteros positivos.'
    );
    return;
  }
  next();
};
