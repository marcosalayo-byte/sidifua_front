import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgbModal, NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'; // Importar NgbTooltipModule
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';
import { UserService } from './../../../services/user.service';
import { ToastrService } from 'ngx-toastr';
import { ValidatorToolsService } from '../../../services/validator-tools.service';
import { FilterStateService, BaseFilters } from './../../../services/filter-state.service'; // Importar servicio de filtros

import { FuaItemDTO } from './../../../models/fua-item-dto'; // Asumo que es el item
import { IpressDTO } from '../../../models/ipress-dto';
import { eServiceStatus } from './../../../models/api-response';

// Interfaz para el item de la lista (ajusta según lo que devuelva tu API)
interface ExamenPersonaItem {
  Fua_Id: number;
  Examen_Id: number;
  sFuaNro: string;
  sExaCodigo: string;
  sExaNombre: string;
  sPerDocumento: string;
  sPerNombres: string; // O sPrsNombreCompleto
  dExaFechaExamen: string; // O dFUAFechaAtencion
}

// Filtros por defecto para esta pantalla
const defaultConsultaFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sBusqueda: '',
};

@Component({
  selector: 'app-examen-lista',
  standalone: true,
  templateUrl: './examen-lista.component.html',
  styleUrls: ['./examen-lista.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NgbDropdownModule, // Reemplazado NgbModal si no se usa
    NgbPaginationModule,
    FontAwesomeModule,
    NgbTooltipModule // Añadido para ngbTooltip
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamenListaComponent implements OnInit, OnDestroy {
  // Inyección de dependencias
  private apiService = inject(ApiService);
  private dataList = inject(DataListService);
  private usersrv = inject(UserService);
  private modal = inject(NgbModal);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);
  private valTool = inject(ValidatorToolsService);
  private filterService = inject(FilterStateService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);

  // Clave única para el servicio de filtros
  private readonly filterKey = 'examenConsultar';

  // Estado del componente
  lstExamenPersona: ExamenPersonaItem[] = [];
  sMensaje: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  // Paginación
  page: number;
  pageSize: number;
  collectionSize = 0;

  // Formulario de filtros
  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  constructor() {
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultConsultaFilters);

    // Unificar todos los filtros en un solo FormGroup
    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sBusqueda: [initialFilters.sBusqueda]
    });

    // Restaurar paginación
    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    this.valTool.subsForceUpper(this.filterForm.get('sBusqueda'));
    this.buscarExamenes(false); // Carga inicial sin resetear página
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Se llama con el botón Buscar o Enter
  triggerSearch(): void {
    this.page = 1; // Resetea la página
    this.buscarExamenes();
  }

  // Se llama con la paginación o cambio de tamaño de página
  handlePageOrSizeChange(): void {
    this.buscarExamenes(false); // No resetea la página
  }

  buscarExamenes(resetPage = true): void {
    if (this.filterForm.invalid) {
      this.toastr.warning('Por favor, ingrese fechas válidas.', 'Fechas Inválidas');
      this.filterForm.markAllAsTouched();
      return;
    }

    if (resetPage) {
      this.page = 1;
    }

    this.loading = true;
    this.lstExamenPersona = [];
    this.sMensaje = 'Buscando exámenes...';
    this.cdRef.markForCheck();

    const formValue = this.filterForm.value;

    // Guardar filtros en el servicio
    this.filterService.setFilters(this.filterKey, {
      ...formValue,
      page: this.page,
      pageSize: this.pageSize
    });

    const params = {
      Ipress_Id: +this.dataList.getCurrentIpress(),
      Fua_Id: -1,
      FechaIni: formValue.dFechaIni, // El endpoint espera 'FechaIni'
      FechaFin: formValue.dFechaFin,
      sExaComodin: formValue.sBusqueda || '', // El endpoint espera 'sExaComodin'
      sortOrder: "DESC",
      pageNumber: this.page - 1, // API usa 0-based
      pageSize: this.pageSize,
    };
    console.log("params: ",params)
    this.apiService.setLoader('filtro');
    this.apiService.query('ExamenLaboratorio/ConsultarFiltroExamenPersona', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (d) => {
        this.apiService.remLoader('filtro');
        const result = d.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK && d.bodyResponse) {
          this.lstExamenPersona = d.bodyResponse.content || [];
          this.collectionSize = parseInt(d.bodyResponse.totalElements || '0', 10);
          if (this.lstExamenPersona.length === 0) {
            this.sMensaje = 'No se encontraron exámenes para los filtros seleccionados.';
          }
        } else {
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.sMensaje = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck();
      },
      error: (e) => {
        this.apiService.remLoader('filtro');
        this.loading = false;
        this.initialLoadComplete = true;
        this.sMensaje = 'Ocurrió un error de conexión al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error('Error en API Query:', e);
        this.cdRef.markForCheck();
      }
    });
    console.log('Parámetros de búsqueda:', params);
  }

  verExamen(item: ExamenPersonaItem): void {
    this.router.navigate(['/examenpersona', item.Fua_Id, item.Examen_Id]);
  }
}
