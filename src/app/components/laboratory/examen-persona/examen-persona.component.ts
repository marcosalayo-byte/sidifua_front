import { Component, OnInit, ChangeDetectorRef, OnDestroy, inject } from '@angular/core';
import { CommonModule, DatePipe, Location } from '@angular/common'; // Importar CommonModule y DatePipe
import { ActivatedRoute, Router, RouterLink } from '@angular/router'; // Importar Router y RouterLink
import * as html2pdf from 'html2pdf.js';
import { forkJoin, Subject, of } from 'rxjs'; // Importar forkJoin, Subject, of
import { takeUntil, catchError } from 'rxjs/operators'; // Importar takeUntil, catchError

import { ApiService } from '../../../services/api.service';
import { ResultadoDto } from '../../../models/resultado';
import { eServiceStatus } from '../../../models/api-response';
import { ToastrService } from 'ngx-toastr'; // Importar ToastrService
// Asumo que tu HTML usa FontAwesome
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  standalone: true, // <-- 1. Convertido a Standalone
  selector: 'app-examen-persona',
  templateUrl: './examen-persona.component.html',
  styleUrls: ['./examen-persona.component.css'],
  imports: [ // <-- 2. Añadir imports
    CommonModule,
    RouterLink,
    DatePipe,
    FontAwesomeModule
    // Si usas ngbTooltip, añádelo: NgbTooltipModule
  ]
})
export class ExamenPersonaComponent implements OnInit, OnDestroy {

  // --- 3. Inyección de Dependencias con inject() ---
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);
  private toastr = inject(ToastrService); // Usar ToastrService
  private cdRef = inject(ChangeDetectorRef);
  private location = inject(Location);

  // --- Propiedades ---
  ocultarTd = false;
  fuaId: number = 0;
  examenId: number = 0;
  sExamen: string = "Cargando...";
  lstExamenResultado: ResultadoDto[] = [];
  sMensaje: string = 'Cargando datos...';
  loading = true; // Estado de carga

  // Datos del Paciente Fua
  oPacienteFua1: any = null;
  oFua3: any = null;
  nEdad: string | null = null; // Cambiado a string para Años/Meses/Días
  fechaSistema: Date = new Date();
  oDatosIpress: any = null;
  sIpressCabecera: string = '';
  sIprNombre: string = '';

  private destroy$ = new Subject<void>();

  constructor() { }

  ngOnInit(): void {
    // --- 4. Leer IDs desde la RUTA (ActivatedRoute) ---
    // Ya no se usa apiService.oClase
    this.fuaId = +(this.route.snapshot.paramMap.get('fuaId') ?? 0);
    this.examenId = +(this.route.snapshot.paramMap.get('examenId') ?? 0);

    console.log(`Cargando detalle para Fua_Id: ${this.fuaId}, Examen_Id: ${this.examenId}`);

    if (this.fuaId > 0 && this.examenId > 0) {
      this.cargarDatosCombinados();
    } else {
      this.toastr.error('IDs de FUA o Examen inválidos.', 'Error de Ruta');
      this.router.navigate(['/labprocedimientos']); // Volver a la lista
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // --- 5. Cargar todos los datos en paralelo ---
  cargarDatosCombinados(): void {
    this.loading = true;
    this.sMensaje = 'Cargando datos...';
    this.cdRef.markForCheck();

    const fuaData$ = this.apiService.query('FUA/ConsultarxId', { id: this.fuaId }).pipe(
      catchError(err => {
        console.error("Error cargando FUA/ConsultarxId", err);
        this.toastr.error('Error al cargar datos del FUA.');
        return of(null); // Devuelve null si falla
      })
    );

    const examenData$ = this.apiService.query('ResultadoLaboratorio/ObtenerExamenResultados', {
      "Fua_Id": this.fuaId,
      "Examen_Id": this.examenId,
      "nResEstado": -1, // Traer todos
    }).pipe(
      catchError(err => {
        console.error("Error cargando ObtenerExamenResultados", err);
        this.toastr.error('Error al cargar resultados del examen.');
        return of(null); // Devuelve null si falla
      })
    );
    forkJoin({
      fuaRes: fuaData$,
      examenRes: examenData$
    }).pipe(takeUntil(this.destroy$)).subscribe(({ fuaRes, examenRes }) => {

      // --- Procesar Datos del FUA ---
      if (fuaRes && fuaRes.headerResponse.resultResponse.Status === eServiceStatus.OK && fuaRes.bodyResponse) {
        const fuaCompleta = fuaRes.bodyResponse;
        this.oPacienteFua1 = fuaCompleta.Fua1;
        this.oFua3 = fuaCompleta.Fua3;
        this.oDatosIpress = fuaCompleta.DatosIpress;
        this.sIprNombre = this.oDatosIpress?.sIprNombre;
        this.sIpressCabecera = this.obtenerCabecera(this.oDatosIpress?.nIprCategoria);
        this.nEdad = this.ObtenerEdad(this.oPacienteFua1?.dPerFechaNacimiento);
      }

      // --- Procesar Datos del Examen ---
      if (examenRes && examenRes.headerResponse.resultResponse.Status === eServiceStatus.OK && Array.isArray(examenRes.bodyResponse)) {
        this.lstExamenResultado = examenRes.bodyResponse;
        if (this.lstExamenResultado.length > 0) {
          // Asigna el nombre del examen basado en el primer campo
          this.sExamen = this.lstExamenResultado[0].sResExamenNombre || 'Detalle de Examen';
        } else {
          this.sMensaje = 'Este examen no tiene campos de resultado configurados.';
        }
      } else {
        this.sMensaje = 'No se encontraron resultados para este examen.';
      }

      this.loading = false;
      this.cdRef.markForCheck(); // Notifica a Angular que actualice la vista
    });
  }

  // --- (generarExamenPDF y otros métodos se mantienen, pero asegúrate de que el 'id' exista) ---
  async generarExamenPDF() {
    this.apiService.setLoader('pdf');
    // Busca el elemento por ID. Asegúrate que tu HTML tenga <div id="examenHtml">
    let content: HTMLElement = document.getElementById('examenHtml');
    if (!content) {
        this.toastr.error('No se encontró el elemento para generar el PDF.', 'Error');
        this.apiService.remLoader('pdf');
        return;
    }
    // ... (resto de tu lógica de html2pdf) ...
  }

  // --- 6. FUNCIÓN ObtenerEdad ACTUALIZADA ---
  ObtenerEdad(sFechaNac: string | null | undefined): string | null {
    if (!sFechaNac) return null;
    try {
      const birthDate = new Date(sFechaNac);
      if (isNaN(birthDate.getTime())) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      birthDate.setHours(0, 0, 0, 0);
      if (birthDate > today) return null;

      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      let days = today.getDate() - birthDate.getDate();

      if (days < 0) {
        months--;
        const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += lastMonth.getDate();
      }
      if (months < 0) {
        years--;
        months += 12;
      }
      if (years >= 1) {
        return years === 1 ? "1 año" : `${years} años`;
      }
      if (months >= 1) {
        return months === 1 ? "1 mes" : `${months} meses`;
      }
      return days === 1 ? "1 día" : `${days} días`;
    } catch (e) {
      console.error("Error al calcular edad:", e);
      return null;
    }
  }

  obtenerCabecera(dato: number | null | undefined): string {
    if (dato == 2) {
      return 'PS. ';
    } else if (dato == 3 || dato == 4) {
      return 'CS. ';
    }
    return ''; // Devuelve string vacío si no coincide
  }

  regresar(): void {
    this.location.back();
  }

  imprimir() {
    window.print();
  }
}
