import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgbDropdownModule, NgbPaginationModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';
import { ToastrService } from 'ngx-toastr';
import { eServiceStatus } from './../../../models/api-response';

// Define una interfaz para los ítems de la lista
interface InformeListItem {
  InformeMedico_Id: number;
  NroExpediente: string;
  FechaSolicitud: string;
  NombreCompletoPaciente: string;
  DocumentoPaciente: string;
  DiagnosticoPrincipal: string;
}

@Component({
  standalone: true,
  selector: 'app-informe-index',
  templateUrl: './informes-index.component.html',
  styleUrls: ['./informes-index.component.css'],
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    NgbDropdownModule, NgbPaginationModule, FontAwesomeModule, NgbTooltipModule
  ]
})
export class InformesIndexComponent implements OnInit {
  informesList: InformeListItem[] = [];
  listMessage: string = 'Realice una búsqueda para cargar los datos.';

  // Variables para paginación
  page = 1;
  pageSize = 10;
  collectionSize = 0;

  // Controles para los filtros
  sBusqueda = new FormControl('');
  private readonly today = new Date().toISOString().split('T')[0];
  dFechaIni: string = this.today;
  dFechaFin: string = this.today;

  constructor(
    private api: ApiService,
    private dataList: DataListService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.buscarInformes();
  }

  buscarInformes(): void {
    const params = {
      Ipress_Id: +this.dataList.getCurrentIpress(),
      dFechaInicio: this.dFechaIni,
      dFechaFinal: this.dFechaFin,
      sInformeComodin: this.sBusqueda.value || '',
      pageNumber: this.page - 1,
      pageSize: this.pageSize,
    };

    this.informesList = [];
    this.api.query('FUA/ConsultarInformesMedicos', params).subscribe({
      next: (response) => {
        const result = response.headerResponse.resultResponse;

        if (result.Status === eServiceStatus.OK) {
          this.informesList = response.bodyResponse.content;
          this.collectionSize = response.bodyResponse.totalElements;
          if (this.informesList.length === 0) {
            this.listMessage = 'No se encontraron informes para los filtros seleccionados.';
          }
        } else {
          this.toastr.error(result.Description, result.Status);
        }
      },
      error: (e) => {
        this.listMessage = 'Ocurrió un error al realizar la consulta.';
        this.toastr.error('No se pudo comunicar con el servidor.', 'Error de Conexión');
        console.error(e);
      }
    });
  }
}
