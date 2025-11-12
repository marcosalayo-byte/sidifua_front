import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; // Importar FormGroup, Builder, Validators
import { CommonModule, DatePipe } from '@angular/common'; // Importar CommonModule, DatePipe
import { Router, RouterLink } from '@angular/router'; // Importar Router, RouterLink
import { NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'; // Importar módulos Ngb
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'; // Importar FontAwesome
import { ApiService } from '../../../services/api.service';
import { UserService } from '../../../services/user.service';
import { DataListService } from '../../../services/data-list.service';
import { ToastrService } from 'ngx-toastr'; // Importar ToastrService
import { FuaItemDTO } from '../../../models/fua-item-dto';
import { IpressDTO } from '../../../models/ipress-dto';
import { ValidatorToolsService } from '../../../services/validator-tools.service';
import { FilterStateService, BaseFilters } from '../../../services/filter-state.service'; // Importar servicio de filtros
import { Subject } from 'rxjs'; // Importar Subject
import { takeUntil } from 'rxjs/operators'; // Importar takeUntil
import { eServiceStatus } from './../../../models/api-response'; // Importar eServiceStatus

// Definir filtros por defecto para esta pantalla
const defaultAuditoriaFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sEstadoAceptacion: -1,
  Ipress_Id: -1,
  sBusqueda: ''
};

@Component({
  standalone: true, // Convertido a Standalone
  selector: 'app-fua-auditoria',
  templateUrl: './fua-auditoria.component.html',
  styleUrls: ['./fua-auditoria.component.css'],
  imports: [ // Añadir imports para Standalone
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NgbDropdownModule,
    NgbPaginationModule,
    FontAwesomeModule,
    NgbTooltipModule
  ],
  providers: [DatePipe] // Proveer DatePipe
})
export class FuaAuditoriaComponent implements OnInit, OnDestroy {
  // Inyección de dependencias
  private apiService = inject(ApiService);
  private usersrv = inject(UserService);
  private dataList = inject(DataListService);
  private fb = inject(FormBuilder);
  private valTool = inject(ValidatorToolsService);
  private filterService = inject(FilterStateService);
  private toastr = inject(ToastrService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);

  // Clave única para el servicio de filtros
  private readonly filterKey = 'fuaAuditoria';

  // Estado del componente
  filterForm: FormGroup; // Formulario reactivo para filtros
  fuaList: FuaItemDTO[] = [];
  lstIpress: IpressDTO[] = [];
  sMensaje: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  // Paginación
  page: number;
  pageSize: number;
  collectionSize = 0;

  private destroy$ = new Subject<void>(); // Para desuscripciones

  constructor() {
    // Restaurar filtros del servicio o usar defaults
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultAuditoriaFilters);

    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sEstadoAceptacion: [initialFilters.sEstadoAceptacion],
      Ipress_Id: [initialFilters.Ipress_Id],
      sBusqueda: [initialFilters.sBusqueda]
    });

    // Restaurar paginación
    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    this.ListarIpress();
    this.buscarFua(false); // Carga inicial

    // Aplicar lógica de mayúsculas al control de búsqueda
    this.valTool.subsForceUpper(this.filterForm.get('sBusqueda'));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Se llama con el botón Buscar o Enter
  triggerSearch(): void {
    this.page = 1; // Resetea la página
    this.buscarFua();
  }

  // Se llama con la paginación o cambio de tamaño de página
  handlePageOrSizeChange(): void {
    this.buscarFua(false); // No resetea la página
  }

  buscarFua(resetPage = true): void {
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
    this.sMensaje = 'Buscando FUAs para auditoría...';
    this.cdRef.markForCheck();

    const formValue = this.filterForm.value;

    // Guardar filtros en el servicio
    this.filterService.setFilters(this.filterKey, {
      ...formValue,
      page: this.page,
      pageSize: this.pageSize
    });

    const params = {
      Ipress_Id: parseInt(formValue.Ipress_Id, 10),
      Fua_Id: -1,
      dFechaInicio: formValue.dFechaIni,
      dFechaFinal: formValue.dFechaFin,
      filter: "",
      filterValue: "",
      sortOrder: "DESC", // Ordenar por más reciente
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
      Estado: 1, // Tu lógica original filtraba por Estado = 1
      Aceptacion: parseInt(formValue.sEstadoAceptacion, 10),
      sFuaComodin: formValue.sBusqueda || '',
    };

    this.apiService.setLoader('filtro');
    this.apiService.query('FUA/ConsultarFiltro', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (d) => {
        this.apiService.remLoader('filtro');
        const result = d.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK && d.bodyResponse) {
          this.fuaList = d.bodyResponse.content || [];
          this.collectionSize = parseInt(d.bodyResponse.totalElements || '0', 10);
          if (this.fuaList.length === 0) {
            this.sMensaje = 'No se encontraron FUAs para los filtros seleccionados.';
          }
        } else {
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.sMensaje = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
          this.fuaList = [];
          this.collectionSize = 0;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck();
      },
      error: (e) => {
        this.apiService.remLoader('filtro');
        this.loading = false;
        this.initialLoadComplete = true;
        this.fuaList = [];
        this.collectionSize = 0;
        this.sMensaje = 'Ocurrió un error de conexión al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error('Error en API Query:', e);
        this.cdRef.markForCheck();
      }
    });
  }

  clic_EditarRutaLink(): void {
    this.apiService.editRutaLinkObs('/auditoria');
  }

  ListarIpress(): void {
    this.apiService.query('Ipress/GetDataSelect', { "Estado": 1 }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (d) => {
        if (d.headerResponse.resultResponse.Status === eServiceStatus.OK && Array.isArray(d.bodyResponse)) {
          this.lstIpress = d.bodyResponse;
        } else {
          this.toastr.error('No se pudo cargar la lista de IPRESS.');
        }
      },
      error: (e) => {
        this.toastr.error('Error de conexión al cargar IPRESS.');
        console.error('Error listando IPRESS:', e);
      }
    });
  }

  // --- FUNCIÓN AÑADIDA ---
  quitarSegundos(horaString: string | null | undefined): string {
    if (!horaString) {
      return '';
    }
    const partes = horaString.split(':');
    return partes.length >= 2 ? `${partes[0]}:${partes[1]}` : horaString;
  }
}
