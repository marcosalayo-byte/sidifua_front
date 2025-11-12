import { Component, OnInit, ChangeDetectorRef, OnDestroy, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';
import { ToastrService } from 'ngx-toastr';
import { eServiceStatus } from './../../../models/api-response';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FilterStateService, BaseFilters } from '../../../services/filter-state.service';

// Interfaz para el item de la tabla
interface FuaDispensarItem {
  Fua_Id: number;
  sFuaNro: string;
  sPrsNombreCompleto: string;
  sPerDocumento: string;
  dFUAFechaAtencion: string;
  EstadoDispensacion: number; // 0=Pendiente, 1=Parcial, 2=Completo
}

// Filtros por defecto para esta pantalla
const defaultDispensarFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sBusqueda: '',
};

@Component({
  standalone: true,
  selector: 'app-medicamento-lista',
  templateUrl: './medicamento-lista.component.html',
  styleUrls: ['./medicamento-lista.component.css'],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    NgbPaginationModule, FontAwesomeModule, NgbTooltipModule, NgbDropdownModule
  ],
  providers: [DatePipe]
})
export class MedicamentoListaComponent implements OnInit, OnDestroy {

  private api = inject(ApiService);
  private dataList = inject(DataListService);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);
  private filterService = inject(FilterStateService);

  private readonly filterKey = 'medicamentoLista';

  listaFuas: FuaDispensarItem[] = [];
  listMessage: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  page: number;
  pageSize: number;
  collectionSize = 0;

  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  constructor() {
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultDispensarFilters);

    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sBusqueda: [initialFilters.sBusqueda] // Filtro de Paciente
    });

    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    this.buscarFuasPorDispensar();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  triggerSearch(): void {
    this.page = 1;
    this.buscarFuasPorDispensar();
  }

  handlePageOrSizeChange(): void {
    this.buscarFuasPorDispensar(false);
  }

  buscarFuasPorDispensar(resetPage = true): void {
    if (this.filterForm.invalid) {
      this.toastr.warning('Por favor, ingrese fechas válidas.', 'Fechas Inválidas');
      return;
    }

    if (resetPage) {
      this.page = 1;
    }

    this.loading = true;
    this.listaFuas = [];
    this.listMessage = 'Buscando FUAs con prescripciones...';
    this.cdRef.markForCheck();

    const formValue = this.filterForm.value;

    this.filterService.setFilters(this.filterKey, {
      ...formValue,
      page: this.page,
      pageSize: this.pageSize
    });

    const params = {
      Ipress_Id: +this.dataList.getCurrentIpress(),
      dFechaInicio: formValue.dFechaIni,
      dFechaFinal: formValue.dFechaFin,
      sComodinPaciente: formValue.sBusqueda || '',
      nFuaEstado: 1, // Solo FUAs activas
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
    };

    this.api.query('Medicamento/ConsultarFUAPorMedicamentos', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        const result = response.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK && response.bodyResponse) {
          this.listaFuas = response.bodyResponse.Listcontent || [];
          this.collectionSize = parseInt(response.bodyResponse.totalElements || '0', 10);
          if (this.listaFuas.length === 0) {
            this.listMessage = 'No se encontraron FUAs con prescripciones para esos filtros.';
          }
        } else {
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.listMessage = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck();
        console.log('API Query Response:', response);
      },
      error: (e) => {
        this.loading = false;
        this.initialLoadComplete = true;
        this.listMessage = 'Ocurrió un error de conexión al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error('Error en API Query:', e);
        this.cdRef.markForCheck();
      }
    });
  }

  /**
   * Navega a la página de detalle para dispensar
   */
  irADispensar(fuaId: number): void {
    // Asume que la ruta es /medicamentos/dispensar/:fuaId
    this.router.navigate(['/medicamentoentrega', fuaId]);
  }

  /**
   * Navega al Anexo 2 (Medicamentos) del FUA PDF
   */
  verReceta(fuaId: number): void {
    this.router.navigate(['/receta', fuaId]);
  }
}
