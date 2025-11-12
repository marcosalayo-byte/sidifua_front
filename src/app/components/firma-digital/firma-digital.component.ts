import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; // Importar FormGroup, Builder, Validators
import { CommonModule, DatePipe } from '@angular/common'; // Importar CommonModule
import { Router, RouterLink } from '@angular/router'; // Importar Router, RouterLink
import { NgbModal, NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'; // Importar módulos Ngb
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'; // Importar FontAwesome
import { ApiService } from '../../services/api.service';
import { UserService } from '../../services/user.service';
import { DataListService } from '../../services/data-list.service';
import { ToastrService } from 'ngx-toastr'; // Importar ToastrService
import { FuaItemDTO } from './../../models/fua-item-dto';
import { eModulo } from './../../models/user-dto'; // Asumo que se necesita para permisos
import { eServiceStatus } from './../../models/api-response';
import { FilterStateService, BaseFilters } from './../../services/filter-state.service'; // Importar servicio de filtros
import { Subject } from 'rxjs'; // Importar Subject
import { takeUntil } from 'rxjs/operators'; // Importar takeUntil
import { environment } from '../../../environments/environment';

// Definir filtros por defecto para esta pantalla
const defaultFirmaFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sBusqueda: '',
  mostrarAnulados: false
};

@Component({
  standalone: true, // Convertido a Standalone
  selector: 'app-firma-digital',
  templateUrl: './firma-digital.component.html',
  styleUrls: ['./firma-digital.component.css'],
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
export class FirmaDigitalComponent implements OnInit, OnDestroy {
  // Inyección de dependencias
  private api = inject(ApiService);
  private dataList = inject(DataListService);
  private usersrv = inject(UserService);
  private modal = inject(NgbModal);
  private toastr = inject(ToastrService);
  private fb = inject(FormBuilder);
  private filterService = inject(FilterStateService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);

  // Clave única para el servicio de filtros
  private readonly filterKey = 'firmaDigital';

  // Estado del componente
  fuaList: FuaItemDTO[] = [];
  fuaListMessage: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  // Paginación
  page: number;
  pageSize: number;
  collectionSize = 0;

  // Formulario de filtros
  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  // Propiedades del componente original
  pdfUrl: string = environment.UrlpdfApi;
  secretKey = '##SIDIFUA2025##'; // Mantenido de tu código original

  constructor() {
    // Restaurar filtros del servicio o usar defaults
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultFirmaFilters);

    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sBusqueda: [initialFilters.sBusqueda],
      mostrarAnulados: [initialFilters.mostrarAnulados]
    });

    // Restaurar paginación
    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    this.buscarFua(false); // Carga inicial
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
      this.toastr.warning('Por favor, ingrese fechas válidas.', 'Fechas Inválidas');
      this.filterForm.markAllAsTouched();
      return;
    }

    if (resetPage) {
      this.page = 1;
    }

    this.loading = true;
    this.fuaList = [];
    this.fuaListMessage = 'Buscando FUAs para firmar...';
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
      dFechaInicio: formValue.dFechaIni,
      dFechaFinal: formValue.dFechaFin,
      Estado: formValue.mostrarAnulados ? -1 : 1,
      Aceptacion: -1,
      sFuaComodin: formValue.sBusqueda || '',
      filter: "",
      filterValue: "",
      sortOrder: "DESC",
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
      User_Id: this.usersrv.getUserId(),
    };

    this.api.setLoader('filtro');
    // Usar el endpoint correcto
    this.api.query('FUA/ConsultarFiltroFuaDigital', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (d) => {
        this.api.remLoader('filtro');
        const result = d.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK && d.bodyResponse) {
          this.fuaList = d.bodyResponse.content || [];
          this.collectionSize = parseInt(d.bodyResponse.totalElements || '0', 10);
          if (this.fuaList.length === 0) {
            this.fuaListMessage = 'No se encontraron FUAs para los filtros seleccionados.';
          }
        } else {
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.fuaListMessage = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
          this.fuaList = [];
          this.collectionSize = 0;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck();
      },
      error: (e) => {
        this.api.remLoader('filtro');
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

  verPdfFirmado(ruta: string): void {
    const uri = this.pdfUrl + ruta;
    window.open(uri, '_blank');
  }

  // Función auxiliar para quitar segundos (si la necesitas en el HTML)
  quitarSegundos(horaString: string | null | undefined): string {
    if (!horaString) return '';
    const partes = horaString.split(':');
    return partes.length >= 2 ? `${partes[0]}:${partes[1]}` : horaString;
  }
}
