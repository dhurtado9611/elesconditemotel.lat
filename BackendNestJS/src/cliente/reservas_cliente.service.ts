import { BadRequestException, Injectable } from '@nestjs/common';
import { Not } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReservasCliente } from './reservas_cliente.entity';
import { CreateReservaClienteDto } from './dto/create-reserva-cliente.dto';

const TOTAL_HABITACIONES = 16;

@Injectable()
export class ReservasClienteService {
  constructor(
    @InjectRepository(ReservasCliente)
    private readonly reservasRepo: Repository<ReservasCliente>,
  ) {}

  async create(dto: CreateReservaClienteDto): Promise<ReservasCliente> {
    // El estado y la confirmación los decide el motel, nunca el cliente.
    const reserva = this.reservasRepo.create({
      ...dto,
      estado: 'pendiente',
      confirmado_por_admin: false,
    });
    return await this.reservasRepo.save(reserva);
  }

  async findAll(): Promise<ReservasCliente[]> {
    return await this.reservasRepo.find({
      order: { fecha: 'DESC', hora_entrada: 'ASC' },
    });
  }

  async findByCliente(cliente_id: string): Promise<ReservasCliente[]> {
    return await this.reservasRepo.find({
      where: { cliente_id },
      order: { fecha: 'DESC' },
    });
  }

  async findByFecha(fecha: string): Promise<ReservasCliente[]> {
    return await this.reservasRepo.find({
      where: { fecha },
      order: { hora_entrada: 'ASC' },
    });
  }

  async findHabitacionesOcupadas(fecha: string): Promise<number[]> {
    const reservas = await this.reservasRepo.find({ where: { fecha } });
    return reservas.map((r) => parseInt(r.habitacion));
  }

  async findHabitacionesDisponibles(fecha: string): Promise<{ disponibles: number[] }> {
    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      throw new BadRequestException('fecha debe tener formato YYYY-MM-DD');
    }
    const reservas = await this.reservasRepo.find({
      where: { fecha, estado: Not('cancelada') },
    });
    const ocupadas = new Set(reservas.map((r) => parseInt(r.habitacion, 10)));
    const disponibles = Array.from({ length: TOTAL_HABITACIONES }, (_, i) => i + 1).filter(
      (n) => !ocupadas.has(n),
    );
    return { disponibles };
  }
}
