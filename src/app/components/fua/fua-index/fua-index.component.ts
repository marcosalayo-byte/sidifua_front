import { Component, OnInit, OnDestroy, ChangeDetectorRef, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; // Importar FormBuilder y FormGroup
import { NgbModal, NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'; // Añadir NgbTooltipModule
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Subject } from 'rxjs'; // Importar Subject
import { takeUntil } from 'rxjs/operators'; // Importar takeUntil

import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';
import { UserService } from './../../../services/user.service';
import { ToastService } from './../../../services/toast.service'; // Se mantiene ToastService (como en tu original)
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';
import { FilterStateService, BaseFilters } from './../../../services/filter-state.service'; // Importar servicio de filtros

import { FuaItemDTO } from './../../../models/fua-item-dto';
import { eModulo } from './../../../models/user-dto';
import { eServiceStatus } from './../../../models/api-response';

// Define los filtros por defecto para ESTA pantalla
const defaultFuaFilters: BaseFilters = {
  dFechaIni: new Date().toISOString().split('T')[0],
  dFechaFin: new Date().toISOString().split('T')[0],
  sBusqueda: '',
  mostrarAnulados: false
};

@Component({
  standalone: true,
  selector: 'app-fua-index',
  templateUrl: './fua-index.component.html',
  styleUrls: ['./fua-index.component.css'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NgbDropdownModule,
    NgbPaginationModule,
    FontAwesomeModule,
    NgbTooltipModule // Añadido para ngbTooltip
  ]
})
export class FuaIndexComponent implements OnInit, OnDestroy {
  // Inyección de dependencias
  private api = inject(ApiService);
  private dataList = inject(DataListService);
  private usersrv = inject(UserService);
  private modal = inject(NgbModal);
  private toastr = inject(ToastService);
  private fb = inject(FormBuilder);
  private filterService = inject(FilterStateService);
  private cdRef = inject(ChangeDetectorRef);
  private router = inject(Router);

  // Clave única para este componente en el servicio de filtros
  private readonly filterKey = 'fuaIndex';

  // Estado del componente
  fuaList: FuaItemDTO[] = [];
  fuaListMessage: string = 'Realice una búsqueda para cargar los datos.';
  loading = false;
  initialLoadComplete = false; // Para manejar el mensaje de "No existen datos"

  // Paginación
  page: number;
  pageSize: number;
  collectionSize = 0;

  // Formulario de filtros
  filterForm: FormGroup;
  private destroy$ = new Subject<void>();

  constructor() {
    // Inicializa el formulario con el estado guardado o valores por defecto
    const initialFilters = this.filterService.getFilters(this.filterKey, defaultFuaFilters);
    this.filterForm = this.fb.group({
      dFechaIni: [initialFilters.dFechaIni, Validators.required],
      dFechaFin: [initialFilters.dFechaFin, Validators.required],
      sBusqueda: [initialFilters.sBusqueda],
      mostrarAnulados: [initialFilters.mostrarAnulados]
    });
    // Restaura estado de paginación
    this.page = initialFilters.page ?? 1;
    this.pageSize = initialFilters.pageSize ?? 10;
  }

  ngOnInit(): void {
    // Carga inicial usando los filtros restaurados
    this.buscarFua(false);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Se llama con el botón Buscar o Enter
  triggerSearch(): void {
    this.page = 1; // Resetea la página a 1 solo en búsquedas manuales
    this.buscarFua();
  }

  // Se llama con la paginación o cambio de tamaño de página
  handlePageOrSizeChange(): void {
    this.buscarFua(false); // No resetea la página
  }

  buscarFua(resetPage = true): void {
    if (this.filterForm.invalid) {
      this.toastr.fail('Fechas Inválidas', 'Por favor, ingrese fechas válidas.');
      this.filterForm.markAllAsTouched();
      return;
    }

    if (resetPage) {
      this.page = 1;
    }

    this.loading = true;
    this.fuaList = [];
    this.fuaListMessage = 'Buscando FUAs...';
    this.cdRef.markForCheck(); // Actualiza la vista para mostrar loader

    const formValue = this.filterForm.value;

    // Guardar filtros actuales y paginación en el servicio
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
      filter: '',
      filterValue: '',
      sortOrder: 'DESC', // Ordenar por más reciente por defecto
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
    };

    this.api.setLoader('filtro');
    this.api.query('FUA/ConsultarFiltro', params).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.api.remLoader('filtro');
        const result = response.headerResponse.resultResponse;

        if (result.Status === eServiceStatus.OK) {
          this.fuaList = response.bodyResponse.content || [];
          this.collectionSize = response.bodyResponse.totalElements || 0;
          if (this.fuaList.length === 0) {
            this.fuaListMessage = `No existen datos de FUA para los filtros seleccionados.`;
          }
        } else {
          this.toastr.fail(result.Status, result.Description);
          this.fuaList = [];
          this.collectionSize = 0;
        }
        this.loading = false;
        this.initialLoadComplete = true;
        this.cdRef.markForCheck(); // Notifica a Angular
      },
      error: (e) => {
        this.api.remLoader('filtro');
        this.loading = false;
        this.initialLoadComplete = true;
        this.fuaListMessage = 'Ocurrió un error al realizar la consulta.';
        this.toastr.fail('Error de Conexión', 'No se pudo comunicar con el servidor.');
        console.error(e);
        this.cdRef.markForCheck();
      }
    });
  }

  canDelete(): boolean {
    return this.usersrv.hasPermission(eModulo.ELIMINAR_FUA);
  }

  confirmDel(fua: FuaItemDTO): void {
    const modalRef = this.modal.open(ConfirmacionComponent);
    modalRef.componentInstance.description = `Seguro que desea eliminar la FUA ${fua.sFuaNro}?`;

    modalRef.result.then((confirm: boolean) => {
      if (confirm) {
        this.eliminarFua(fua.Fua_Id);
      }
    }).catch(() => { /* Modal dismissed */ });
  }

  private eliminarFua(fuaId: number): void {
    const payload = {
      id: fuaId,
      User_Id: this.usersrv.getUserId(),
      Fecha: this.usersrv.getDateISOString()
    };

    this.api.query('FUA/Eliminar', payload).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        const result = response.headerResponse.resultResponse;
        if (result.Status === eServiceStatus.OK) {
          this.fuaList = this.fuaList.filter((item) => item.Fua_Id !== fuaId);
          this.collectionSize--;
          this.toastr.success(result.Description);
        } else {
          this.toastr.fail(result.Status, result.Description);
        }
        this.cdRef.markForCheck();
      },
      error: (e) => {
        this.toastr.fail('Error', 'Ocurrió un error al eliminar la FUA.');
        console.error(e);
      }
    });
  }

  quitarSegundos(horaString: string): string {
    if (!horaString) {
      return '';
    }
    const partes = horaString.split(':');
    return partes.length >= 2 ? `${partes[0]}:${partes[1]}` : horaString;
  }

  clic_EditarRutaLink(): void {
    this.api.editRutaLinkObs('/fua');
  }
}
