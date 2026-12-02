
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

interface Cliente {
  id: string;
  nombres: string;
  apellidos: string;
  identificacion: string;
  telefono: string;
  correo: string;
  direccion: string;
  fechaRegistro: string;
  estado: 'Activo' | 'Inactivo';
}

interface Reserva {
  id?: string;
  codigo?: string;
  tipo?: string;
  cliente?: string;
  clienteId?: string;
  paqueteNombre?: string;
  destino?: string;
  fechaSalida?: string;
  viajeros?: number;
  total?: number;
  estado?: string;
}

interface Pago {
  id?: string;
  codigo?: string;
  reservaId?: string;
  codigoReserva?: string;
  cliente?: string;
  clienteId?: string;
  paqueteNombre?: string;
  monto?: number;
  metodo?: string;
  referencia?: string;
  fecha?: string;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {

  private readonly CLAVE_CLIENTES = 'destinos_globales_clientes';
  private readonly CLAVE_RESERVAS = 'destinos_globales_reservas';
  private readonly CLAVE_PAGOS = 'destinos_globales_pagos';

  clientes: Cliente[] = [];
  reservas: Reserva[] = [];
  pagos: Pago[] = [];

  busqueda = '';
  filtroEstado = 'Todos';

  mostrarFormulario = false;
  mostrarDetalle = false;
  modoEdicion = false;

  clienteSeleccionado: Cliente | null = null;

  nombreUsuario = 'Administrador';

  formulario: Cliente = this.nuevoFormulario();

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarReservas();
    this.cargarPagos();
  }

  private nuevoFormulario(): Cliente {
    return {
      id: '',
      nombres: '',
      apellidos: '',
      identificacion: '',
      telefono: '',
      correo: '',
      direccion: '',
      fechaRegistro: new Date().toISOString(),
      estado: 'Activo'
    };
  }

  private cargarClientes(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_CLIENTES);
      this.clientes = datos ? JSON.parse(datos) : [];
    } catch {
      this.clientes = [];
    }
  }

  private cargarReservas(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_RESERVAS);
      this.reservas = datos ? JSON.parse(datos) : [];
    } catch {
      this.reservas = [];
    }
  }

  private cargarPagos(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_PAGOS);
      this.pagos = datos ? JSON.parse(datos) : [];
    } catch {
      this.pagos = [];
    }
  }

  private guardarClientes(): void {
    localStorage.setItem(
      this.CLAVE_CLIENTES,
      JSON.stringify(this.clientes)
    );
  }

  get clientesFiltrados(): Cliente[] {
    const termino = this.busqueda.trim().toLowerCase();

    return this.clientes.filter(cliente => {
      const nombreCompleto =
        `${cliente.nombres} ${cliente.apellidos}`.toLowerCase();

      const coincideBusqueda =
        !termino ||
        nombreCompleto.includes(termino) ||
        cliente.identificacion.toLowerCase().includes(termino) ||
        cliente.correo.toLowerCase().includes(termino) ||
        cliente.telefono.toLowerCase().includes(termino);

      const coincideEstado =
        this.filtroEstado === 'Todos' ||
        cliente.estado === this.filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }

  get totalActivos(): number {
    return this.clientes.filter(c => c.estado === 'Activo').length;
  }

  get totalInactivos(): number {
    return this.clientes.filter(c => c.estado === 'Inactivo').length;
  }

  get totalReservas(): number {
    return this.reservas.filter(r => r.tipo === 'Reserva').length;
  }

  get nombreCompletoSeleccionado(): string {
    if (!this.clienteSeleccionado) return '';

    return `${this.clienteSeleccionado.nombres} ${this.clienteSeleccionado.apellidos}`;
  }

  get reservasDelCliente(): Reserva[] {
    if (!this.clienteSeleccionado) return [];

    const cliente = this.clienteSeleccionado;
    const nombre = this.normalizarNombre(
      `${cliente.nombres} ${cliente.apellidos}`
    );

    return this.reservas.filter(reserva => {
      const coincideId =
        !!reserva.clienteId && reserva.clienteId === cliente.id;

      const coincideNombre =
        this.normalizarNombre(reserva.cliente || '') === nombre;

      return (coincideId || coincideNombre) &&
        (reserva.tipo === 'Reserva' || !reserva.tipo);
    });
  }

  get pagosDelCliente(): Pago[] {
    if (!this.clienteSeleccionado) return [];

    const reservas = this.reservasDelCliente;

    const ids = reservas.map(r => r.id).filter(Boolean);
    const codigos = reservas.map(r => r.codigo).filter(Boolean);

    return this.pagos.filter(pago => {
      const coincideId =
        !!pago.clienteId &&
        pago.clienteId === this.clienteSeleccionado?.id;

      const coincideNombre =
        this.normalizarNombre(pago.cliente || '') ===
        this.normalizarNombre(this.nombreCompletoSeleccionado);

      const coincideReserva =
        (!!pago.reservaId && ids.includes(pago.reservaId)) ||
        (!!pago.codigoReserva && codigos.includes(pago.codigoReserva));

      return coincideId || coincideNombre || coincideReserva;
    });
  }

  get totalComprasCliente(): number {
    return this.reservasDelCliente.reduce(
      (total, reserva) => total + Number(reserva.total || 0),
      0
    );
  }

  get totalPagadoCliente(): number {
    return this.pagosDelCliente.reduce(
      (total, pago) => total + Number(pago.monto || 0),
      0
    );
  }

  get saldoPendienteCliente(): number {
    return Math.max(0, this.totalComprasCliente - this.totalPagadoCliente);
  }

  private normalizarNombre(nombre: string): string {
    return nombre
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.formulario = this.nuevoFormulario();
    this.mostrarFormulario = true;
  }

  editarCliente(cliente: Cliente): void {
    this.modoEdicion = true;
    this.formulario = { ...cliente };
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.formulario = this.nuevoFormulario();
  }

  guardarCliente(): void {
    const nombres = this.formulario.nombres.trim();
    const apellidos = this.formulario.apellidos.trim();
    const identificacion = this.formulario.identificacion.trim();
    const telefono = this.formulario.telefono.trim();
    const correo = this.formulario.correo.trim();

    if (!nombres || !apellidos || !identificacion || !telefono || !correo) {
      alert('Completa los campos obligatorios del cliente.');
      return;
    }

    const identificacionDuplicada = this.clientes.some(cliente =>
      cliente.identificacion === identificacion &&
      cliente.id !== this.formulario.id
    );

    if (identificacionDuplicada) {
      alert('Ya existe un cliente registrado con esa identificación.');
      return;
    }

    const correoDuplicado = this.clientes.some(cliente =>
      cliente.correo.toLowerCase() === correo.toLowerCase() &&
      cliente.id !== this.formulario.id
    );

    if (correoDuplicado) {
      alert('Ya existe un cliente registrado con ese correo.');
      return;
    }

    if (this.modoEdicion) {
      this.clientes = this.clientes.map(cliente =>
        cliente.id === this.formulario.id
          ? { ...this.formulario, nombres, apellidos, identificacion, telefono, correo }
          : cliente
      );
    } else {
      const nuevoCliente: Cliente = {
        ...this.formulario,
        id: this.generarId(),
        nombres,
        apellidos,
        identificacion,
        telefono,
        correo,
        fechaRegistro: new Date().toISOString()
      };

      this.clientes.unshift(nuevoCliente);
    }

    this.guardarClientes();
    this.cerrarFormulario();
  }

  cambiarEstado(cliente: Cliente): void {
    cliente.estado = cliente.estado === 'Activo' ? 'Inactivo' : 'Activo';
    this.guardarClientes();
  }

  eliminarCliente(cliente: Cliente): void {
    const tieneReservas = this.reservas.some(reserva => {
      const coincideId = reserva.clienteId === cliente.id;
      const coincideNombre =
        this.normalizarNombre(reserva.cliente || '') ===
        this.normalizarNombre(`${cliente.nombres} ${cliente.apellidos}`);

      return coincideId || coincideNombre;
    });

    if (tieneReservas) {
      alert(
        'Este cliente tiene reservas asociadas. Puedes desactivarlo, pero no eliminarlo para conservar su historial.'
      );
      return;
    }

    const confirmar = confirm(
      `¿Deseas eliminar al cliente ${cliente.nombres} ${cliente.apellidos}?`
    );

    if (!confirmar) return;

    this.clientes = this.clientes.filter(c => c.id !== cliente.id);
    this.guardarClientes();
  }

  verDetalle(cliente: Cliente): void {
    this.clienteSeleccionado = cliente;
    this.cargarReservas();
    this.cargarPagos();
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.clienteSeleccionado = null;
  }

  actualizarDatos(): void {
    this.cargarClientes();
    this.cargarReservas();
    this.cargarPagos();
  }

  cerrarSesion(): void {
    this.router.navigate(['/login']);
  }

  private generarId(): string {
    return `CLI-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
}
