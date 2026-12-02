
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';

interface PaqueteTuristico {
  id: number;
  nombre: string;
  destino: string;
  pais: string;
  categoria: string;
  duracion: number;
  precio: number;
  hotel: string;
  transporte: string;
  descripcion: string;
  itinerario: string;
  imagen: string;
  cupos: number;
}

@Component({
  selector: 'app-paquetes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './paquetes.html',
  styleUrl: './paquetes.css'
})
export class Paquetes implements OnInit {

  private readonly STORAGE_KEY = 'destinos_globales_paquetes';

  constructor(
    public auth: Auth,
    private router: Router
  ) {
    if (!this.auth.usuarioActual) {
      this.router.navigate(['/login']);
    }
  }

  get nombreUsuario(): string {
    return this.auth.usuarioActual ?? 'Administrador';
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }

  paquetes: PaqueteTuristico[] = [];

  busqueda = '';
  categoriaSeleccionada = 'Todos';

  mostrarFormulario = false;
  mostrarDetalle = false;
  modoEdicion = false;

  paqueteSeleccionado: PaqueteTuristico | null = null;

  imagenVistaPrevia = '';
  procesandoImagen = false;

  categorias = [
    'Todos',
    'Aventura',
    'Playa',
    'Cultural',
    'Familiar',
    'Lujo'
  ];

  nuevoPaquete: PaqueteTuristico = this.crearPaqueteVacio();

  ngOnInit(): void {
    this.cargarPaquetes();
  }

  crearPaqueteVacio(): PaqueteTuristico {
    return {
      id: 0,
      nombre: '',
      destino: '',
      pais: '',
      categoria: 'Aventura',
      duracion: 1,
      precio: 0,
      hotel: '',
      transporte: 'Avión',
      descripcion: '',
      itinerario: '',
      imagen: '',
      cupos: 10
    };
  }

  cargarPaquetes(): void {
    const datos = localStorage.getItem(this.STORAGE_KEY);

    if (datos !== null) {
      try {
        this.paquetes = JSON.parse(datos);
      } catch {
        this.paquetes = [];
      }
      return;
    }

    this.paquetes = [
      {
        id: 1,
        nombre: 'Descubre París',
        destino: 'París',
        pais: 'Francia',
        categoria: 'Cultural',
        duracion: 7,
        precio: 2450,
        hotel: 'Hotel Paris Centre',
        transporte: 'Avión',
        descripcion: 'Disfruta de una experiencia inolvidable en la ciudad del amor.',
        itinerario: 'Día 1: Llegada. Día 2: Torre Eiffel. Día 3: Museo del Louvre. Día 4: Recorrido por la ciudad.',
        imagen: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
        cupos: 15
      },
      {
        id: 2,
        nombre: 'Aventura Tropical',
        destino: 'Bali',
        pais: 'Indonesia',
        categoria: 'Aventura',
        duracion: 6,
        precio: 1890,
        hotel: 'Bali Paradise Resort',
        transporte: 'Avión',
        descripcion: 'Explora playas paradisíacas, templos y paisajes naturales.',
        itinerario: 'Día 1: Llegada. Día 2: Templos de Bali. Día 3: Playas tropicales.',
        imagen: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
        cupos: 12
      },
      {
        id: 3,
        nombre: 'Historia y Cultura',
        destino: 'Roma',
        pais: 'Italia',
        categoria: 'Cultural',
        duracion: 5,
        precio: 1970,
        hotel: 'Roma Central Hotel',
        transporte: 'Avión',
        descripcion: 'Conoce los monumentos históricos y la cultura italiana.',
        itinerario: 'Día 1: Llegada. Día 2: Coliseo romano. Día 3: Vaticano.',
        imagen: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
        cupos: 20
      },
      {
        id: 4,
        nombre: 'Vacaciones Familiares',
        destino: 'Cancún',
        pais: 'México',
        categoria: 'Familiar',
        duracion: 8,
        precio: 2880,
        hotel: 'Cancún Beach Resort',
        transporte: 'Avión y transporte privado',
        descripcion: 'Vacaciones familiares con actividades recreativas y playas.',
        itinerario: 'Día 1: Llegada. Día 2: Playa. Día 3: Parque acuático.',
        imagen: 'https://images.unsplash.com/photo-1510097467424-192d713fd8b2?w=800',
        cupos: 18
      },
      {
        id: 5,
        nombre: 'Rutas Modernas',
        destino: 'Tokio',
        pais: 'Japón',
        categoria: 'Aventura',
        duracion: 9,
        precio: 3200,
        hotel: 'Tokyo City Hotel',
        transporte: 'Avión y tren',
        descripcion: 'Descubre la tecnología, gastronomía y cultura japonesa.',
        itinerario: 'Día 1: Llegada. Día 2: Shibuya. Día 3: Tokio tradicional.',
        imagen: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
        cupos: 10
      },
      {
        id: 6,
        nombre: 'Paraíso Caribeño',
        destino: 'Cartagena',
        pais: 'Colombia',
        categoria: 'Playa',
        duracion: 4,
        precio: 890,
        hotel: 'Hotel Caribe Cartagena',
        transporte: 'Avión y transporte turístico',
        descripcion: 'Relájate en las playas del Caribe colombiano.',
        itinerario: 'Día 1: Llegada. Día 2: Centro histórico. Día 3: Islas del Rosario.',
        imagen: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800',
        cupos: 25
      }
    ];

    this.guardarEnStorage();
  }

  guardarEnStorage(): void {
    try {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify(this.paquetes)
      );
    } catch {
      alert('No se pudo guardar. La imagen puede ser demasiado grande.');
    }
  }

  get paquetesFiltrados(): PaqueteTuristico[] {
    const texto = this.busqueda.toLowerCase().trim();

    return this.paquetes.filter(paquete => {
      const coincideBusqueda =
        paquete.nombre.toLowerCase().includes(texto) ||
        paquete.destino.toLowerCase().includes(texto) ||
        paquete.pais.toLowerCase().includes(texto);

      const coincideCategoria =
        this.categoriaSeleccionada === 'Todos' ||
        paquete.categoria === this.categoriaSeleccionada;

      return coincideBusqueda && coincideCategoria;
    });
  }

  get totalDestinos(): number {
    return new Set(
      this.paquetes.map(p => p.destino.toLowerCase())
    ).size;
  }

  get precioPromedio(): number {
    if (!this.paquetes.length) return 0;

    return this.paquetes.reduce(
      (total, p) => total + p.precio, 0
    ) / this.paquetes.length;
  }

  abrirFormulario(): void {
    this.modoEdicion = false;
    this.nuevoPaquete = this.crearPaqueteVacio();
    this.imagenVistaPrevia = '';
    this.mostrarFormulario = true;
  }

  editarPaquete(paquete: PaqueteTuristico): void {
    this.modoEdicion = true;
    this.nuevoPaquete = { ...paquete };
    this.imagenVistaPrevia = paquete.imagen;
    this.mostrarFormulario = true;
    this.mostrarDetalle = false;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.imagenVistaPrevia = '';
    this.nuevoPaquete = this.crearPaqueteVacio();
  }

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      alert('Selecciona una imagen válida.');
      input.value = '';
      return;
    }

    if (archivo.size > 10 * 1024 * 1024) {
      alert('La imagen no debe superar los 10 MB.');
      input.value = '';
      return;
    }

    this.procesandoImagen = true;

    const lector = new FileReader();

    lector.onload = () => {
      const imagen = new Image();

      imagen.onload = () => {
        const canvas = document.createElement('canvas');
        const maximo = 1000;

        const escala = Math.min(
          1,
          maximo / Math.max(imagen.width, imagen.height)
        );

        canvas.width = Math.round(imagen.width * escala);
        canvas.height = Math.round(imagen.height * escala);

        const contexto = canvas.getContext('2d');

        if (!contexto) {
          this.procesandoImagen = false;
          alert('No se pudo procesar la imagen.');
          return;
        }

        contexto.drawImage(
          imagen,
          0,
          0,
          canvas.width,
          canvas.height
        );

        this.imagenVistaPrevia =
          canvas.toDataURL('image/jpeg', 0.75);

        this.nuevoPaquete.imagen = this.imagenVistaPrevia;
        this.procesandoImagen = false;
      };

      imagen.onerror = () => {
        this.procesandoImagen = false;
        alert('No se pudo cargar la imagen.');
      };

      imagen.src = lector.result as string;
    };

    lector.onerror = () => {
      this.procesandoImagen = false;
      alert('Error al leer la imagen.');
    };

    lector.readAsDataURL(archivo);
  }

  quitarImagen(): void {
    this.imagenVistaPrevia = '';
    this.nuevoPaquete.imagen = '';
  }

  guardarPaquete(): void {
    if (
      !this.nuevoPaquete.nombre.trim() ||
      !this.nuevoPaquete.destino.trim() ||
      !this.nuevoPaquete.pais.trim() ||
      this.nuevoPaquete.precio <= 0 ||
      this.nuevoPaquete.duracion < 1 ||
      this.nuevoPaquete.cupos < 0
    ) {
      alert('Completa correctamente los campos obligatorios.');
      return;
    }

    if (this.procesandoImagen) {
      alert('Espera a que termine de procesarse la imagen.');
      return;
    }

    const editando = this.modoEdicion;

    if (editando) {
      const indice = this.paquetes.findIndex(
        p => p.id === this.nuevoPaquete.id
      );

      if (indice !== -1) {
        this.paquetes[indice] = { ...this.nuevoPaquete };
      }
    } else {
      this.nuevoPaquete.id = Date.now();
      this.paquetes.unshift({ ...this.nuevoPaquete });
    }

    this.guardarEnStorage();
    this.cerrarFormulario();

    alert(
      editando
        ? 'Paquete actualizado correctamente.'
        : 'Paquete registrado correctamente.'
    );
  }

  verDetalles(paquete: PaqueteTuristico): void {
    this.paqueteSeleccionado = paquete;
    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.paqueteSeleccionado = null;
  }

  eliminarPaquete(paquete: PaqueteTuristico): void {
    const confirmar = confirm(
      `¿Estás seguro de eliminar el paquete "${paquete.nombre}"?`
    );

    if (!confirmar) return;

    this.paquetes = this.paquetes.filter(
      p => p.id !== paquete.id
    );

    this.guardarEnStorage();

    if (this.paqueteSeleccionado?.id === paquete.id) {
      this.cerrarDetalle();
    }
  }
}
