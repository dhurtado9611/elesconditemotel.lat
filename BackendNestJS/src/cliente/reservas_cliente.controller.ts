import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    Query,
    UseGuards,
  } from '@nestjs/common';
  import { ReservasClienteService } from '../cliente/reservas_cliente.service';
  import { CreateReservaClienteDto } from '../cliente/dto/create-reserva-cliente.dto';
  import { JwtAuthGuard } from '../auth/jwt-auth.guard';

  @Controller('reservas-cliente')
  export class ReservasClienteController {
    constructor(private readonly reservasService: ReservasClienteService) {}

    // Pública a propósito: es el formulario de reserva que llena el huésped
    // sin sesión iniciada.
    // Pública: el formulario de reserva web consulta qué habitaciones quedan
    // libres en una fecha. Solo devuelve números de habitación, sin datos de clientes.
    // Debe declararse antes de ':cliente_id' para que no la capture esa ruta.
    @Get('disponibles')
    disponibles(@Query('fecha') fecha: string) {
      return this.reservasService.findHabitacionesDisponibles(fecha);
    }

    @Post()
    create(@Body() createReservaDto: CreateReservaClienteDto) {
      return this.reservasService.create(createReservaDto);
    }

    // A partir de acá se expone PII de clientes (nombre, correo, teléfono):
    // requiere sesión iniciada.
    @UseGuards(JwtAuthGuard)
    @Get()
    findAll() {
      return this.reservasService.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get(':cliente_id')
    findByCliente(@Param('cliente_id') cliente_id: string) {
      return this.reservasService.findByCliente(cliente_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('/fecha/:fecha')
    findByFecha(@Param('fecha') fecha: string) {
      return this.reservasService.findByFecha(fecha);
    }
  }