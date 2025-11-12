import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiService } from './../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import { ToastrService } from 'ngx-toastr'; // O tu ToastService
import { FuaDisplayComponent } from './../../fua/fua-display/fua-display.component';
import { FuaAprobarComponent } from './../../fua/fua-aprobar/fua-aprobar.component';

// Importa tus modelos de datos
import { Dx } from './../../../models/dx';
import { General } from './../../../models/general';
import { Triaje } from './../../../models/triaje';
import { Vacunas } from './../../../models/vacunas';
import { Observacion } from './../../../models/observacion';

// Interfaz para el objeto que viene en FuaDetalleObs
interface DetalleObsDTO {
  Fua_Id: number;
  DetalleObs_Id: number;
  DescripcionObs: string;
}

@Component({
  standalone: true,
  selector: 'app-fua-auditoria-ver',
  templateUrl: './fua-auditoria-ver.component.html',
  styleUrls: ['./fua-auditoria-ver.component.css'], // Asegúrate de tener este archivo
  imports: [
    CommonModule,
    RouterLink,
    FuaDisplayComponent,  // Importa el hijo (vista)
    FuaAprobarComponent   // Importa el hijo (aprobación)
  ]
  // changeDetection: ChangeDetectionStrategy.OnPush // Puedes añadir OnPush para optimizar
})
export class FuaAuditoriaVerComponent implements OnInit {
  // Inyección de dependencias
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private cdRef = inject(ChangeDetectorRef);

  fua_id: number = 0;
  // Propiedad para el hijo <app-fua-aprobar>
  isDataLoaded = false;

  // Propiedades de datos para pasar al hijo <app-fua-display>
  fGeneral: General | any = {};
  fTriaje: Triaje | any = {};
  fVacunas: Vacunas | any = {};
  fDx: Dx[] | any[] = [{}];
  fObs: Observacion[] | any[] = [{}];
  fDI: any = {};

  nFuaAceptacion: number = 0; // Valor por defecto
  sFuaAceptacionComentario: string = ''; // Valor por defecto
  obsCriterio1Actual: boolean = false;
  obsCriterio2Actual: boolean = false;
  obsCriterio3Actual: boolean = false;
  obsCriterio4Actual: boolean = false;
  obsCriterio5Actual: boolean = false;

  constructor() { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id'); // O 'fua_id', depende de tu ruta
    if (id) {
      this.fua_id = +id;
      this.loadFUA();
    } else {
      this.toastr.error('No se encontró el ID del FUA en la ruta.');
      this.router.navigate(['/auditoria']); // Regresa a la lista
    }
  }

  loadFUA() {
    let req = { id: this.fua_id };
    this.api.query('FUA/ConsultarxId', req).subscribe({
      next: (d) => {
        console.log('Respuesta de la API: ', d);
        if (d.headerResponse.resultResponse.Status === eServiceStatus.OK && d.bodyResponse) {
          // Asigna los datos a las propiedades
          this.fGeneral = d.bodyResponse.Fua1;
          this.fTriaje = d.bodyResponse.Fua2;
          this.fVacunas = d.bodyResponse.Fua22;
          this.fDx = d.bodyResponse.Fua3;
          this.fObs = d.bodyResponse.FuaDetalleObs;
          this.fDI = d.bodyResponse.DatosIpress;
          this.nFuaAceptacion = this.fGeneral?.nFuaAceptacion ?? 0;
          this.sFuaAceptacionComentario = this.fGeneral?.sFuaAceptacionComentario ?? '';
          const fuaDetalleObs: DetalleObsDTO[] = d.bodyResponse.FuaDetalleObs || [];
          const savedCheckboxIds = fuaDetalleObs.map(item => item.DetalleObs_Id);
          this.obsCriterio1Actual = savedCheckboxIds.includes(1);
          this.obsCriterio2Actual = savedCheckboxIds.includes(2);
          this.obsCriterio3Actual = savedCheckboxIds.includes(3);
          this.obsCriterio4Actual = savedCheckboxIds.includes(4);
          this.obsCriterio5Actual = savedCheckboxIds.includes(5);
          this.isDataLoaded = true; // Indica que los datos cargaron
          this.cdRef.markForCheck(); // Notifica a Angular
        } else {
          this.toastr.error(d.headerResponse.resultResponse.Description || 'No se pudo cargar el FUA.');
        }
      },
      error: (e) => {
        this.toastr.error('Error de conexión al cargar el FUA.', 'Error');
        console.error(e);
      }
    });
    console.log('Datos obtenidos: ',req);
  }
}
