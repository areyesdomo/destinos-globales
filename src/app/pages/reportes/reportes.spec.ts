import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Reportes } from './reportes';

describe('Reportes', () => {
  let component: Reportes;
  let fixture: ComponentFixture<Reportes>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Reportes],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Reportes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter reservations by client or destination', () => {
    component.filtro = 'París';

    expect(component.reportesFiltrados.length).toBe(1);
    expect(component.reportesFiltrados[0].cliente).toBe('Ana García');
  });

  it('should add and persist a reservation', () => {
    component.abrirDialogNuevo();
    component.guardarReporte({
      id: 0,
      codigo: 'RES-1400',
      cliente: 'Prueba Usuario',
      destino: 'Quito',
      fecha: '2026-12-01',
      paquete: 'Paquete Andes',
      estado: 'Confirmada',
      monto: 1500,
    });

    expect(component.reportes.some((reporte) => reporte.codigo === 'RES-1400')).toBe(true);
    expect(localStorage.getItem('destinos-globales-reportes')).toContain('RES-1400');
  });

  it('should cancel deletion when the confirmation is rejected', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const cantidadInicial = component.reportes.length;

    component.eliminarReporte(1);

    expect(component.reportes.length).toBe(cantidadInicial);
  });
});
