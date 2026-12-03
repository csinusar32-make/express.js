import { Paginated } from '../dtos/pagination.dto';
import { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import { Loan, LoanFilters, LoanRepository } from '../repositories/loan.repository';
import { RoomRepository } from '../repositories/room.repository';
import { UserRepository } from '../repositories/user.repository';

export class LoanService {
  constructor(
    private readonly loanRepository: LoanRepository,
    private readonly roomRepository: RoomRepository,
    private readonly userRepository: UserRepository
  ) {}

  public async createLoan(input: ICreateLoanDTO): Promise<Loan> {
    const sala = await this.roomRepository.findById(input.roomId);
    if (!sala) {
      throw new DomainError('NOT_FOUND', 'No existe el ambiente indicado.');
    }
    if (sala.estado !== 'OPERATIVO') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El ambiente indicado no está operativo y no admite préstamos nuevos.'
      );
    }

    if (!(await this.loanRepository.isActiveInstructor(input.instructorId))) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El instructor seleccionado no existe o no está activo.'
      );
    }

    const guarda = await this.userRepository.findById(input.guardaId);
    if (!guarda) {
      throw new DomainError('NOT_FOUND', 'No existe el guarda indicado.');
    }
    if (!guarda.activo || guarda.rol !== 'GUARDA') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El guarda debe estar activo y tener rol GUARDA.'
      );
    }

    // numeroPc > 0 lo garantiza el CHECK de PostgreSQL; P2004 se traduce a 400.
    return this.loanRepository.create(input);
  }

  public getLoans(filters: LoanFilters = {}): Promise<Paginated<Loan>> {
    return this.loanRepository.findAll(filters);
  }

  public async getLoanDetail(
    id: string,
    ownership: Pick<LoanFilters, 'instructorId' | 'guardaId'> = {}
  ): Promise<Loan> {
    const prestamo = await this.loanRepository.findById(id);
    if (!prestamo) {
      throw new DomainError('NOT_FOUND', `No existe un préstamo con identificador ${id}.`);
    }
    if (
      (ownership.instructorId && prestamo.instructorId !== ownership.instructorId) ||
      (ownership.guardaId && prestamo.guardaId !== ownership.guardaId)
    ) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para consultar este préstamo.');
    }
    return prestamo;
  }

  public async acceptLoan(id: string, instructorId: string): Promise<Loan> {
    await this.getLoanDetail(id, { instructorId });
    const actualizado = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );
    if (actualizado) {
      return actualizado;
    }

    const actual = await this.loanRepository.findById(id);
    if (!actual) {
      throw new DomainError('NOT_FOUND', `No existe un préstamo con identificador ${id}.`);
    }
    if (actual.instructorId !== instructorId) {
      throw new DomainError('FORBIDDEN', 'No tienes permiso para aceptar este préstamo.');
    }
    throw new DomainError(
      'CONFLICT',
      'El préstamo ya fue aceptado y no puede aceptarse nuevamente.'
    );
  }
}
