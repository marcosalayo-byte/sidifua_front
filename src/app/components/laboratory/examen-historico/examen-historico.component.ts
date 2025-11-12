import { Component, OnInit, ChangeDetectorRef, OnDestroy, inject } from '@angular/core'; // <-- 1. Importar ChangeDetectorRef
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';
import { ToastrService } from 'ngx-toastr';
import { eServiceStatus } from './../../../models/api-response';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FilterStateService, BaseFilters } from './../../../services/filter-state.service';

// Interfaz para el item de la tabla
interface HistoricoExamenItem {
  Fua_Id: number;
  Examen_Id: number;
  Procedimiento_Id: number;
  sPrsNombreCompleto: string;
  sPerDocumento: string;
  dFUAFechaAtencion: string;
  sIprNombre: string;
  sPrcNombre: string;
  sDiaPrcResultado: string | null;
}

// Filtros por defecto para esta pantalla
const defaultHistoricoFilters: BaseFilters = {
  sBusquedaPaciente: '',
  sBusquedaExamen: '',
};

@Component({
  standalone: true,
  selector: 'app-examen-historico',
  templateUrl: './examen-historico.component.html',
  styleUrls: ['./examen-historico.component.css'],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    NgbPaginationModule, FontAwesomeModule, NgbTooltipModule
  ],
  providers: [DatePipe]
})
export class ExamenHistoricoComponent implements OnInit, OnDestroy {

  private api = inject(ApiService);
  private dataList = inject(DataListService);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);
  private filterService = inject(FilterStateService);

  private readonly filterKey = 'examenHistorico';

  examenList: HistoricoExamenItem[] = [];
  listMessage: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false;

  page: number;
  pageSize: number;
  collectionSize = 0;

  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  constructor() {
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultHistoricoFilters);

    this.filterForm = this.fb.group({
      sBusquedaPaciente: [initialFilters.sBusquedaPaciente],
      sBusquedaExamen: [initialFilters.sBusquedaExamen]
    });

    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  triggerSearch(): void {
    this.page = 1;
    this.buscarHistorico();
  }

  handlePageOrSizeChange(): void {
    this.buscarHistorico(false);
  }

  buscarHistorico(resetPage = true): void {
    if (resetPage) {
      this.page = 1;
    }

    this.loading = true;
    this.examenList = [];
    this.listMessage = 'Buscando exámenes históricos...';

    const formValue = this.filterForm.value;

    this.filterService.setFilters(this.filterKey, {
      ...formValue,
      page: this.page,
      pageSize: this.pageSize
    });

    const params = {
      Ipress_Id: -1,
      sComodinPaciente: formValue.sBusquedaPaciente || '',
      sComodinExamen: formValue.sBusquedaExamen || '',
      nFuaEstado: 1,
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
    };

    this.api.query('Examen/ConsultarExamenesHistoricos', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        const result = response.headerResponse.resultResponse;
        console.log('Respuesta de ConsultarExamenesHistoricos:', response);
        if (result.Status === eServiceStatus.OK && response.bodyResponse) {
          this.examenList = response.bodyResponse.content || [];
          this.collectionSize = parseInt(response.bodyResponse.totalElements || '0', 10);
          if (this.examenList.length === 0) {
            this.listMessage = 'No se encontraron exámenes para los filtros seleccionados.';
          }
        } else {
          this.toastr.error(result.Description || 'Error desconocido', result.Status || 'Error');
          this.listMessage = `Error al consultar: ${result.Description || 'Respuesta inesperada.'}`;
        }
        this.loading = false;
        this.initialLoadComplete = true; // Marca que ya se hizo al menos una búsqueda

        // --- 4. NOTIFICAR A ANGULAR ---
        this.cdRef.markForCheck(); // Actualiza la vista con los nuevos datos
      },
      error: (e) => {
        this.loading = false;
        this.initialLoadComplete = true; // Marca que se intentó buscar
        this.listMessage = 'Ocurrió un error de conexión al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error('Error en API Query:', e);

        // --- 4. NOTIFICAR A ANGULAR ---
        this.cdRef.markForCheck(); // Actualiza la vista para mostrar el error
      }
    });
  }

  verExamen(item: HistoricoExamenItem): void {
    this.router.navigate([
      '/examenpersona', // Ruta base de la página de visualización
      item.Fua_Id,             // Primer parámetro: Fua_Id
      item.Examen_Id           // Segundo parámetro: Examen_Id
    ]);
  }
}
