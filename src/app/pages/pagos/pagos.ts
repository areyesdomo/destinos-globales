
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

interface Reserva {
  id: string;
  codigo: string;
  tipo: string;
  cliente: string;
  paqueteId: string;
  paqueteNombre: string;
  destino: string;
  fechaSalida: string;
  viajeros: number;
  total: number;
  estado: string;
}

interface Pago {
  id: string;
  codigo: string;
  reservaId: string;
  codigoReserva: string;
  cliente: string;
  paqueteNombre: string;
  monto: number;
  metodo: string;
  referencia: string;
  fecha: string;
}

interface CuentaPago {
  reserva: Reserva;
  totalPagado: number;
  saldoPendiente: number;
  estadoPago: string;
}

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './pagos.html',
  styleUrl: './pagos.css'
})
export class Pagos implements OnInit {

  readonly CLAVE_RESERVAS = 'destinos_globales_reservas';
  readonly CLAVE_PAGOS = 'destinos_globales_pagos';

  reservas: Reserva[] = [];
  pagos: Pago[] = [];
  cuentas: CuentaPago[] = [];

  busqueda = '';
  filtroEstado = 'Todos';

  mostrarFormulario = false;
  mostrarDetalle = false;

  reservaSeleccionada: Reserva | null = null;
  cuentaSeleccionada: CuentaPago | null = null;

  mensaje = '';
  error = '';

  formulario = {
    monto: 0,
    metodo: 'Efectivo',
    referencia: ''
  };

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.cargarReservas();
    this.cargarPagos();
    this.actualizarCuentas();
  }

  cargarReservas(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_RESERVAS);
      this.reservas = datos ? JSON.parse(datos) : [];
      if (!Array.isArray(this.reservas)) {
        this.reservas = [];
      }
    } catch {
      this.reservas = [];
    }
  }

  cargarPagos(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_PAGOS);
      this.pagos = datos ? JSON.parse(datos) : [];
      if (!Array.isArray(this.pagos)) {
        this.pagos = [];
      }
    } catch {
      this.pagos = [];
    }
  }

  guardarPagos(): void {
    localStorage.setItem(
      this.CLAVE_PAGOS,
      JSON.stringify(this.pagos)
    );
  }

  actualizarCuentas(): void {
    this.cuentas = this.reservas
      .filter(reserva =>
        reserva.tipo === 'Reserva' &&
        reserva.estado === 'Confirmada'
      )
      .map(reserva => {
        const totalPagado = this.pagos
          .filter(pago => pago.reservaId === reserva.id)
          .reduce((total, pago) => total + Number(pago.monto), 0);

        const saldoPendiente = Math.max(
          0,
          Number(reserva.total) - totalPagado
        );

        let estadoPago = 'Pendiente';

        if (totalPagado > 0 && saldoPendiente > 0) {
          estadoPago = 'Abono parcial';
        } else if (saldoPendiente === 0 && totalPagado > 0) {
          estadoPago = 'Pagado';
        }

        return {
          reserva,
          totalPagado,
          saldoPendiente,
          estadoPago
        };
      });
  }

  get cuentasFiltradas(): CuentaPago[] {
    const termino = this.busqueda.toLowerCase().trim();

    return this.cuentas.filter(cuenta => {
      const coincideBusqueda =
        !termino ||
        cuenta.reserva.codigo?.toLowerCase().includes(termino) ||
        cuenta.reserva.cliente?.toLowerCase().includes(termino) ||
        cuenta.reserva.paqueteNombre?.toLowerCase().includes(termino);

      const coincideEstado =
        this.filtroEstado === 'Todos' ||
        cuenta.estadoPago === this.filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }

  get totalRecaudado(): number {
    return this.pagos.reduce(
      (total, pago) => total + Number(pago.monto),
      0
    );
  }

  get totalPendiente(): number {
    return this.cuentas.reduce(
      (total, cuenta) => total + cuenta.saldoPendiente,
      0
    );
  }

  get pagosRegistrados(): number {
    return this.pagos.length;
  }

  get pagosCompletados(): number {
    return this.cuentas.filter(
      cuenta => cuenta.estadoPago === 'Pagado'
    ).length;
  }

  abrirFormulario(cuenta: CuentaPago): void {
    if (cuenta.saldoPendiente <= 0) {
      return;
    }

    this.cuentaSeleccionada = cuenta;
    this.reservaSeleccionada = cuenta.reserva;

    this.formulario = {
      monto: cuenta.saldoPendiente,
      metodo: 'Efectivo',
      referencia: ''
    };

    this.error = '';
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.cuentaSeleccionada = null;
    this.reservaSeleccionada = null;
    this.error = '';
  }

  registrarPago(): void {
    this.error = '';

    const cuenta = this.cuentaSeleccionada;
    const reserva = this.reservaSeleccionada;
    const monto = Number(this.formulario.monto);

    if (!cuenta || !reserva) {
      this.error = 'No se ha seleccionado una reserva.';
      return;
    }

    if (!Number.isFinite(monto) || monto <= 0) {
      this.error = 'Ingresa un monto válido.';
      return;
    }

    if (monto > cuenta.saldoPendiente) {
      this.error = 'El pago no puede superar el saldo pendiente.';
      return;
    }

    const nuevoPago: Pago = {
      id: 'PAG-' + Date.now(),
      codigo: 'PAG-' + Date.now().toString().slice(-6),
      reservaId: reserva.id,
      codigoReserva: reserva.codigo,
      cliente: reserva.cliente,
      paqueteNombre: reserva.paqueteNombre,
      monto,
      metodo: this.formulario.metodo,
      referencia: this.formulario.referencia.trim(),
      fecha: new Date().toISOString()
    };

    this.pagos.unshift(nuevoPago);
    this.guardarPagos();
    this.actualizarCuentas();

    this.mensaje = 'Pago registrado correctamente.';
    this.cerrarFormulario();
    this.limpiarMensaje();
  }

  verHistorial(cuenta: CuentaPago): void {
    this.cuentaSeleccionada = cuenta;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.cuentaSeleccionada = null;
  }

  get historialSeleccionado(): Pago[] {
    if (!this.cuentaSeleccionada) {
      return [];
    }

    return this.pagos.filter(
      pago => pago.reservaId === this.cuentaSeleccionada?.reserva.id
    );
  }

  recargarDatos(): void {
    this.cargarReservas();
    this.cargarPagos();
    this.actualizarCuentas();
    this.mensaje = 'Información actualizada.';
    this.limpiarMensaje();
  }

  cerrarSesion(): void {
    this.router.navigate(['/login']);
  }

  limpiarMensaje(): void {
    setTimeout(() => {
      this.mensaje = '';
    }, 4000);
  }

  get fechaActual(): string {
    return new Date().toLocaleDateString('es-EC');
  }

}
