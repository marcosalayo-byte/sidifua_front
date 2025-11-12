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

interface ExamenConEstado {
  Procedimiento_Id: number;
  sPrcCodigo: string;
  sPrcNombre: string;
  TieneResultado: boolean;
}

interface FuaExamenPendienteItem {
  Fua_Id: number;
  sFuaNro: string;
  sPrsNombreCompleto: string;
  sPerDocumento: string;
  dFUAFechaAtencion: string;
  nFuaEstado: number;
  EstadoExamenes: number;
  ExamenesDetalle: ExamenConEstado[];
  TotalExamenes: number;
  ExamenesConResultado: number;
}

const defaultLabFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sBusqueda: '',
  mostrarAnulados: false,
};

@Component({
  standalone: true,
  selector: 'app-examen-lista-pendiente',
  templateUrl: './examen-lista-pendiente.component.html',
  styleUrls: ['./examen-lista-pendiente.component.css'],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    NgbDropdownModule, NgbPaginationModule, FontAwesomeModule, NgbTooltipModule
  ],
  providers: [DatePipe]
})
export class ExamenListaPendienteComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private dataList = inject(DataListService);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);
  private filterService = inject(FilterStateService);

  private readonly filterKey = 'labPendingExams';

  fuaList: FuaExamenPendienteItem[] = [];
  fuaListMessage: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  page = 1;
  pageSize = 10;
  collectionSize = 0;

  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  constructor() {
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultLabFilters);

    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sBusqueda: [initialFilters.sBusqueda],
      mostrarAnulados: [initialFilters.mostrarAnulados]
    });
    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    this.buscarExamenesPorRealizar(false);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  triggerSearch(): void {
      this.page = 1;
      this.buscarExamenesPorRealizar();
  }

  handlePageOrSizeChange(): void {
      this.buscarExamenesPorRealizar(false);
  }

  buscarExamenesPorRealizar(resetPage = true): void {
    if (this.filterForm.invalid) {
      this.toastr.warning('Por favor, ingrese fechas válidas.');
      this.filterForm.markAllAsTouched();
      return;
    }

    if (resetPage) {
        this.page = 1;
    }

    this.loading = true;
    this.fuaList = [];
    this.fuaListMessage = 'Buscando FUAs con exámenes pendientes...';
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
      nFuaEstado: formValue.mostrarAnulados ? -1 : 1,
      nFuaAceptacion: -1,
      sFuaComodin: formValue.sBusqueda || '',
      sortOrder: 'DESC',
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
    };

    this.api.query('Procedimiento/ConsultarFUAPorExamenesPendientes', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        const result = response.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK && response.bodyResponse) {
          this.fuaList = response.bodyResponse.Listcontent || [];
          this.collectionSize = parseInt(response.bodyResponse.totalElements || '0', 10);
          if (this.fuaList.length === 0) {
            this.fuaListMessage = 'No se encontraron FUAs con exámenes pendientes para los filtros seleccionados.';
          }
        } else {
          console.error('API returned OK=false or empty bodyResponse:', response);
          this.fuaListMessage = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.fuaList = [];
          this.collectionSize = 0;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck();
      },
      error: (e) => {
        this.loading = false;
        this.initialLoadComplete = true;
        this.fuaList = [];
        this.collectionSize = 0;
        this.fuaListMessage = 'Ocurrió un error de conexión al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error('Error en API Query:', e);
        this.cdRef.markForCheck();
      }
    });
  }

  irAEntregar(fuaId: number): void {
    this.router.navigate(['/exam', fuaId]);
  }

  quitarSegundos(horaString: string | null | undefined): string {
    if (!horaString) return '';
    const partes = horaString.split(':');
    return partes.length >= 2 ? `${partes[0]}:${partes[1]}` : horaString;
  }
}
