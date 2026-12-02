
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

interface Paquete {
  id: string;
  nombre: string;
  destino: string;
  pais: string;
  duracion: number;
  precio: number;
  cupos: number;
  imagen: string;
  descripcion?: string;
}

interface Registro {
  id: string;
  codigo: string;
  tipo: 'Reserva' | 'Cotización';
  cliente: string;
  paqueteId: string;
  paqueteNombre: string;
  destino: string;
  fechaSalida: string;
  viajeros: number;
  duracion: number;
  precioPersona: number;
  total: number;
  estado: string;
  fechaRegistro: string;
}

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas implements OnInit {

  readonly CLAVE_PAQUETES = 'destinos_globales_paquetes';
  readonly CLAVE_REGISTROS = 'destinos_globales_reservas';

  paquetes: Paquete[] = [];
  registros: Registro[] = [];

  usuarioActual: any = null;

  busqueda = '';
  filtroTipo = 'Todos';
  filtroEstado = 'Todos';

  mostrarFormulario = false;
  modoEdicion = false;
  mensaje = '';
  error = '';

  formulario = {
    tipo: 'Reserva' as 'Reserva' | 'Cotización',
    cliente: '',
    paqueteId: '',
    fechaSalida: '',
    viajeros: 1,
    estado: 'Pendiente'
  };

  registroEditando: string | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.cargarPaquetes();
    this.cargarRegistros();
    this.cargarUsuario();
  }

  cargarUsuario(): void {
    const posiblesClaves = [
      'usuarioActual',
      'destinos_globales_usuario',
      'usuario'
    ];

    for (const clave of posiblesClaves) {
      const dato = localStorage.getItem(clave);

      if (dato) {
        try {
          this.usuarioActual = JSON.parse(dato);
          break;
        } catch {
          this.usuarioActual = { nombre: dato };
        }
      }
    }
  }

  cerrarSesion(): void {
    this.router.navigate(['/login']);
  }

  cargarPaquetes(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_PAQUETES);
      const lista = datos ? JSON.parse(datos) : [];

      this.paquetes = Array.isArray(lista)
        ? lista.map((p: any) => this.normalizarPaquete(p))
        : [];
    } catch {
      this.paquetes = [];
    }
  }

  normalizarPaquete(p: any): Paquete {
    return {
      id: String(p.id ?? p.uid ?? p.codigo ?? ''),
      nombre: p.nombre ?? p.titulo ?? p.nombrePaquete ?? 'Paquete sin nombre',
      destino: p.destino ?? p.ciudad ?? '',
      pais: p.pais ?? '',
      duracion: Number(p.duracion ?? p.dias ?? p.numeroDias ?? 1),
      precio: Number(p.precio ?? p.precioPersona ?? p.valor ?? 0),
      cupos: Number(p.cupos ?? p.disponibilidad ?? p.capacidad ?? 0),
      imagen: p.imagen ?? p.foto ?? p.image ?? ''
    };
  }

  cargarRegistros(): void {
    try {
      const datos = localStorage.getItem(this.CLAVE_REGISTROS);
      const lista = datos ? JSON.parse(datos) : [];
      this.registros = Array.isArray(lista) ? lista : [];
    } catch {
      this.registros = [];
    }
  }

  guardarRegistros(): void {
    localStorage.setItem(
      this.CLAVE_REGISTROS,
      JSON.stringify(this.registros)
    );
  }

  get paqueteSeleccionado(): Paquete | undefined {
    return this.paquetes.find(
      p => p.id === this.formulario.paqueteId
    );
  }

  get precioTotal(): number {
    return (this.paqueteSeleccionado?.precio ?? 0) *
      Math.max(1, Number(this.formulario.viajeros) || 1);
  }

  get duracionSeleccionada(): number {
    return this.paqueteSeleccionado?.duracion ?? 0;
  }

  get cuposDisponibles(): number {
    const paquete = this.paqueteSeleccionado;

    if (!paquete) return 0;

    const ocupados = this.registros
      .filter(r =>
        r.paqueteId === paquete.id &&
        r.tipo === 'Reserva' &&
        r.estado === 'Confirmada' &&
        r.id !== this.registroEditando
      )
      .reduce((total, r) => total + Number(r.viajeros || 0), 0);

    return Math.max(0, paquete.cupos - ocupados);
  }

  get reservas(): Registro[] {
    return this.registros.filter(r => r.tipo === 'Reserva');
  }

  get cotizaciones(): Registro[] {
    return this.registros.filter(r => r.tipo === 'Cotización');
  }

  get totalReservas(): number {
    return this.reservas.length;
  }

  get totalCotizaciones(): number {
    return this.cotizaciones.length;
  }

  get reservasConfirmadas(): number {
    return this.reservas.filter(r => r.estado === 'Confirmada').length;
  }

  get registrosFiltrados(): Registro[] {
    const termino = this.busqueda.toLowerCase().trim();

    return this.registros.filter(r => {
      const coincideBusqueda =
        !termino ||
        r.codigo.toLowerCase().includes(termino) ||
        r.cliente.toLowerCase().includes(termino) ||
        r.paqueteNombre.toLowerCase().includes(termino) ||
        r.destino.toLowerCase().includes(termino);

      const coincideTipo =
        this.filtroTipo === 'Todos' || r.tipo === this.filtroTipo;

      const coincideEstado =
        this.filtroEstado === 'Todos' || r.estado === this.filtroEstado;

      return coincideBusqueda && coincideTipo && coincideEstado;
    }).sort((a, b) =>
      new Date(b.fechaRegistro).getTime() -
      new Date(a.fechaRegistro).getTime()
    );
  }

  abrirFormulario(tipo: 'Reserva' | 'Cotización'): void {
    this.limpiarFormulario();
    this.formulario.tipo = tipo;
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.error = '';
    this.modoEdicion = false;
    this.registroEditando = null;
  }

  limpiarFormulario(): void {
    this.formulario = {
      tipo: 'Reserva',
      cliente: '',
      paqueteId: '',
      fechaSalida: '',
      viajeros: 1,
      estado: 'Pendiente'
    };

    this.error = '';
    this.modoEdicion = false;
    this.registroEditando = null;
  }

  guardarRegistro(): void {
    this.error = '';

    const paquete = this.paqueteSeleccionado;
    const viajeros = Number(this.formulario.viajeros);

    if (!this.formulario.cliente.trim()) {
      this.error = 'Ingresa el nombre del cliente.';
      return;
    }

    if (!paquete) {
      this.error = 'Selecciona un paquete disponible.';
      return;
    }

    if (!this.formulario.fechaSalida) {
      this.error = 'Selecciona la fecha de salida.';
      return;
    }

    if (new Date(this.formulario.fechaSalida + 'T00:00:00') <
        new Date(new Date().toDateString())) {
      this.error = 'La fecha de salida no puede ser anterior a hoy.';
      return;
    }

    if (!Number.isInteger(viajeros) || viajeros < 1) {
      this.error = 'La cantidad de viajeros debe ser al menos 1.';
      return;
    }

    if (paquete.cupos <= 0) {
      this.error = 'Este paquete no tiene cupos disponibles.';
      return;
    }

    const estado = this.formulario.tipo === 'Cotización'
      ? this.formulario.estado
      : this.formulario.estado;

    if (
      this.formulario.tipo === 'Reserva' &&
      estado === 'Confirmada' &&
      viajeros > this.cuposDisponibles
    ) {
      this.error = `Solo hay ${this.cuposDisponibles} cupos disponibles.`;
      return;
    }

    if (this.formulario.tipo === 'Cotización' &&
        !['Pendiente', 'Aceptada', 'Rechazada'].includes(estado)) {
      this.error = 'Selecciona un estado válido para la cotización.';
      return;
    }

    const registro: Registro = {
      id: this.registroEditando ?? this.generarId(),
      codigo: this.registroEditando
        ? this.registros.find(r => r.id === this.registroEditando)?.codigo ?? this.generarCodigo()
        : this.generarCodigo(),
      tipo: this.formulario.tipo,
      cliente: this.formulario.cliente.trim(),
      paqueteId: paquete.id,
      paqueteNombre: paquete.nombre,
      destino: [paquete.destino, paquete.pais].filter(Boolean).join(', '),
      fechaSalida: this.formulario.fechaSalida,
      viajeros,
      duracion: paquete.duracion,
      precioPersona: paquete.precio,
      total: paquete.precio * viajeros,
      estado,
      fechaRegistro: this.registroEditando
        ? this.registros.find(r => r.id === this.registroEditando)?.fechaRegistro ?? new Date().toISOString()
        : new Date().toISOString()
    };

    if (this.modoEdicion && this.registroEditando) {
      this.registros = this.registros.map(r =>
        r.id === this.registroEditando ? registro : r
      );
      this.mensaje = 'Registro actualizado correctamente.';
    } else {
      this.registros.unshift(registro);
      this.mensaje = this.formulario.tipo === 'Reserva'
        ? 'Reserva registrada correctamente.'
        : 'Cotización creada correctamente.';
    }

    this.guardarRegistros();
    this.cerrarFormulario();
    this.limpiarFiltrosMensaje();
  }

  editarRegistro(registro: Registro): void {
    this.modoEdicion = true;
    this.registroEditando = registro.id;

    this.formulario = {
      tipo: registro.tipo,
      cliente: registro.cliente,
      paqueteId: registro.paqueteId,
      fechaSalida: registro.fechaSalida,
      viajeros: registro.viajeros,
      estado: registro.estado
    };

    this.mostrarFormulario = true;
    this.error = '';
  }

  cambiarEstado(registro: Registro, nuevoEstado: string): void {
    const estadoAnterior = registro.estado;

    if (
      registro.tipo === 'Reserva' &&
      nuevoEstado === 'Confirmada' &&
      estadoAnterior !== 'Confirmada'
    ) {
      const ocupados = this.registros
        .filter(r =>
          r.paqueteId === registro.paqueteId &&
          r.tipo === 'Reserva' &&
          r.estado === 'Confirmada'
        )
        .reduce((total, r) => total + Number(r.viajeros || 0), 0);

      const paquete = this.paquetes.find(p => p.id === registro.paqueteId);
      const disponibles = Math.max(0, (paquete?.cupos ?? 0) - ocupados);

      if (registro.viajeros > disponibles) {
        this.mensaje = `No se pudo confirmar. Solo quedan ${disponibles} cupos.`;
        return;
      }
    }

    registro.estado = nuevoEstado;
    this.guardarRegistros();
    this.mensaje = 'Estado actualizado correctamente.';
  }

  eliminarRegistro(registro: Registro): void {
    const confirmar = window.confirm(
      `¿Deseas eliminar el registro ${registro.codigo}?`
    );

    if (!confirmar) return;

    this.registros = this.registros.filter(r => r.id !== registro.id);
    this.guardarRegistros();
    this.mensaje = 'Registro eliminado correctamente.';
  }

  generarId(): string {
    return 'reg-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
  }

  generarCodigo(): string {
    const prefijo = this.formulario.tipo === 'Reserva' ? 'RES' : 'COT';
    const numero = Date.now().toString().slice(-6);
    return `${prefijo}-${numero}`;
  }

  obtenerIniciales(nombre: string): string {
    return nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p.charAt(0).toUpperCase())
      .join('');
  }

  limpiarFiltrosMensaje(): void {
    setTimeout(() => this.mensaje = '', 4000);
  }

  refrescarPaquetes(): void {
    this.cargarPaquetes();
  }

  get nombreUsuario(): string {
    return this.usuarioActual?.nombre ??
      this.usuarioActual?.nombres ??
      this.usuarioActual?.email ??
      'Usuario';
  }

  get inicialUsuario(): string {
    return this.nombreUsuario.charAt(0).toUpperCase();
  }

  get fechaMinima(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

}
