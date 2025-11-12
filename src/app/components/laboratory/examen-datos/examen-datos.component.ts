import {
  Component,
  OnInit,
  ChangeDetectorRef,
  OnDestroy,
  inject,
} from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { CommonModule, DatePipe } from "@angular/common";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { NgbTooltipModule } from "@ng-bootstrap/ng-bootstrap";

import { ApiService } from "../../../services/api.service";
import { ResultadoDto } from "../../../models/resultado";
import { eServiceStatus } from "../../../models/api-response";
import { MessageAlertService } from "../../../services/message-alert.service";
import { UserService } from "../../../services/user.service";
import { ToastrService } from "ngx-toastr";
import { Subject, forkJoin } from "rxjs";
import {
  takeUntil,
  switchMap,
  catchError,
  tap,
  filter,
  map,
} from "rxjs/operators";

// --- Interfaces para Tipado del Formulario ---
interface IResultadoCampoForm {
  Resultado_Id: number | null;
  ExamenCampo_Id: number;
  sResResultado: string | null;
  sResExamenNombre?: string | null;
  sExaCamValor?: string | null;
  nExaCamTipo?: number;
  sExaCamTipo?: string | null;
  sExaCamUnidad?: string | null;
  sExaCamRango?: string | null;
  sExaCamDescricion?: string;
  nResEsNumerico?: boolean;
  nResNroOrden?: number;
  nResProcedimientoId?: number;
}

interface IExamenDatosForm {
  Examen_Id: number | null;
  Resultados: IResultadoCampoForm[];
  ResultadoExamen: string | null;
  ResultadoExamenNumerico: number | null;
}

interface ExamenSelectItem {
  value: number; // Examen_Id
  viewValueCode: string;
  viewValueName: string;
  TieneResultado: boolean; // Para la barra de progreso
}

@Component({
  selector: "app-examen-datos",
  templateUrl: "./examen-datos.component.html",
  styleUrls: ["./examen-datos.component.css"],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FontAwesomeModule,
    NgbTooltipModule,
    RouterLink, // Necesario para el botón 'regresar'
  ],
  providers: [DatePipe],
})
export class ExamenDatosComponent implements OnInit, OnDestroy {
  // Inyección de dependencias
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private messageAlert = inject(MessageAlertService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private cdRef = inject(ChangeDetectorRef);
  private toastr = inject(ToastrService);

  // Estado del Componente
  loadingExamenList = false;
  loadingResultFields = false;
  saving = false;
  sMensaje: string = "";
  form: FormGroup<ControlsOf<IExamenDatosForm>>;
  lstExamen: ExamenSelectItem[] = []; // Opciones del Dropdown
  lstExamenResultadoBase: ResultadoDto[] = []; // Plantilla de campos

  // IDs
  nFua_Id: number | null = null;
  nUsuario_Id: number | null = null;

  // Datos Paciente/FUA
  oPacienteFua1: any = null;
  oFua2: any = null;
  oFua3: any = null;
  sEdad: string | null = null; // Renombrado para coincidir con HTML
  fechaSistema: Date = new Date();

  // Estado UI
  mensajeAlerta: string = "";
  claseAlerta: string = "alert alert-info";

  private destroy$ = new Subject<void>();
  selectedExamenId: number | null = null;

  constructor() {
    this.form = this.fb.group({
      Examen_Id: new FormControl<number | null>(null, Validators.required),
      Resultados: this.fb.array<FormGroup<ControlsOf<IResultadoCampoForm>>>([]),
      ResultadoExamen: new FormControl("N", { nonNullable: true }), // Default "Normal"
      ResultadoExamenNumerico: new FormControl<number | null>(null),
    }) as FormGroup<ControlsOf<IExamenDatosForm>>;
  }

  ngOnInit(): void {
    this.nUsuario_Id = this.userService.getUserId();
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const fuaIdStr = params.get("fuaId");
      if (fuaIdStr) {
        this.nFua_Id = parseInt(fuaIdStr, 10);
        this.cargarExamenesAsociadosAlFUA(this.nFua_Id, false); // Carga inicial
        this.obtenerPacienteFua(this.nFua_Id);
      } else {
        this.toastr.error(
          "No se proporcionó el ID de FUA necesario en la ruta.",
          "Error de Ruta"
        );
        this.sMensaje = "Error: Falta Fua_Id en la ruta.";
        this.loadingExamenList = false;
      }
    });

    // Suscripción a valueChanges del dropdown (Corregida)
    this.form
      .get("Examen_Id")
      .valueChanges.pipe(
        takeUntil(this.destroy$),
        tap((value) => console.log(">>> CAMBIO DETECTADO EN DROPDOWN:", value)),
        filter((examenId) => {
          if (examenId === null || examenId === undefined) return false;
          const numExamenId = +examenId;
          const isValid = !isNaN(numExamenId) && numExamenId > 0;
          return isValid;
        })
      )
      .subscribe((examenId) => {
        const numExamenId = +examenId;
        this.selectedExamenId = numExamenId; // Guarda el ID seleccionado
        this.cargarResultadosParaExamen(numExamenId);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // --- Getters para el HTML ---
  get resultadosArray(): FormArray<FormGroup<ControlsOf<IResultadoCampoForm>>> {
    return this.form.get("Resultados") as FormArray<
      FormGroup<ControlsOf<IResultadoCampoForm>>
    >;
  }

  private get camposEditablesCount(): number {
    if (!this.lstExamenResultadoBase) return 0;
    // Cuenta solo los campos que no son de tipo 0 (título)
    return this.lstExamenResultadoBase.filter(campo => campo.nExaCamTipo !== 0).length;
  }

  get showResumenDropdown(): boolean {
    const hayExamenSeleccionado = !!this.selectedExamenId;
    const hayMultiplesCampos = this.camposEditablesCount > 1; // Tu lógica
    const noEsEspecial = this.selectedExamenId !== 82 && this.selectedExamenId !== 83;
    return hayExamenSeleccionado && hayMultiplesCampos && noEsEspecial;
  }

  get showResumenNumericInput(): boolean {
    const hayExamenSeleccionado = !!this.selectedExamenId;
    const hayMultiplesCampos = this.camposEditablesCount > 1; // Tu lógica
    const esEspecial = (this.selectedExamenId === 82 || this.selectedExamenId === 83);
    return hayExamenSeleccionado && hayMultiplesCampos && esEspecial;
  }
  // -------------------------

  get examenesTotales(): number { return this.lstExamen.length; }
  get examenesCompletados(): number {
    if (!this.lstExamen || this.lstExamen.length === 0) { return 0; }
    return this.lstExamen.filter((ex) => ex.TieneResultado).length;
  }

  // Carga el dropdown (Corregido para preservar selección)
  private cargarExamenesAsociadosAlFUA(
    fuaId: number,
    preservarSeleccion: boolean = false
  ): void {
    this.loadingExamenList = true;
    this.sMensaje = "Cargando exámenes asociados...";
    const idActual = this.form.get("Examen_Id").value;

    if (!preservarSeleccion) {
      this.form.get("Examen_Id").reset(null, { emitEvent: false });
      this.selectedExamenId = null;
      this.resultadosArray.clear();
      this.mensajeAlerta = "";
    }
    this.cdRef.markForCheck();

    const body = { Fua_Id: fuaId };

    this.apiService
      .query("FUA/ExamenesPorFUA", body) // Usa el endpoint que devuelve { ..., TieneResultado: true/false }
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          if (
            d.headerResponse.resultResponse.Status === eServiceStatus.OK &&
            Array.isArray(d.bodyResponse)
          ) {
            this.lstExamen = d.bodyResponse;
            if (!preservarSeleccion) {
              this.sMensaje =
                this.lstExamen.length > 0
                  ? "Seleccione un examen."
                  : "Esta FUA no tiene exámenes asociados.";
            }
          } else {
            this.toastr.error(
              "No se pudieron cargar los exámenes asociados a esta FUA."
            );
            this.sMensaje = "Error al cargar exámenes asociados.";
          }
          this.loadingExamenList = false;
          if (preservarSeleccion) {
            this.form.get("Examen_Id").setValue(idActual, { emitEvent: false });
          }
          this.cdRef.markForCheck();
        },
        error: (e) => {
          this.sMensaje = "Ocurrió un error al cargar los exámenes asociados.";
          this.toastr.error(
            "Error de conexión al cargar exámenes asociados.",
            "Error"
          );
          this.loadingExamenList = false;
          this.cdRef.markForCheck();
        },
      });
  }

  // Carga los campos del examen
  private cargarResultadosParaExamen(examenId: number): void {
    this.loadingResultFields = true;
    this.resultadosArray.clear();
    this.lstExamenResultadoBase = [];
    this.mensajeAlerta = "Cargando campos del examen...";
    this.claseAlerta = "alert alert-info";
    this.sMensaje = "";
    this.cdRef.markForCheck();

    const reqResultados = {
      Fua_Id: this.nFua_Id,
      Examen_Id: examenId,
      nResEstado: -1,
    };
    const reqExiste = { Fua_Id: this.nFua_Id, Examen_Id: examenId };

    forkJoin({
      campos: this.apiService.query(
        "ResultadoLaboratorio/ObtenerExamenResultados",
        reqResultados
      ),
      existe: this.apiService.query(
        "ResultadoLaboratorio/ExisteResultadoLaboratorio",
        reqExiste
      ),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: ({ campos, existe }) => {
          let mensajeExistencia = " (Nuevo)";
          this.claseAlerta = "alert alert-info";
          if (
            existe.headerResponse.resultResponse.Status === eServiceStatus.OK
          ) {
            if (existe.bodyResponse === true) {
              this.claseAlerta = "alert alert-primary";
              mensajeExistencia = " (Resultados previos encontrados)";
            } else {
              this.claseAlerta = "alert alert-warning";
              mensajeExistencia = " (Sin resultados previos)";
            }
          }
          console.log("campos obtenidos",campos)
          if (
            campos.headerResponse.resultResponse.Status === eServiceStatus.OK &&
            Array.isArray(campos.bodyResponse)
          ) {
            this.lstExamenResultadoBase = campos.bodyResponse;
            this.lstExamenResultadoBase.forEach((campoBase) => {
              this.resultadosArray.push(this.crearCampoGroup(campoBase));
            });

            // const resumenDropdown = this.form.get("ResultadoExamen");
            // const resumenNumeric = this.form.get("ResultadoExamenNumerico");
            // if (this.showResumenNumericInput) {
            //   resumenNumeric.setValidators([
            //     Validators.required,
            //     Validators.pattern(/^\d+(\.\d{1,2})?$/),
            //   ]);
            //   resumenDropdown.clearValidators();
            //   resumenDropdown.reset("N", { emitEvent: false });
            // } else if (this.showResumenDropdown) {
            //   resumenDropdown.setValidators([Validators.required]);
            //   resumenNumeric.clearValidators();
            //   resumenNumeric.reset(null, { emitEvent: false });
            // } else {
            //   // Caso de 1 solo campo
            //   resumenDropdown.clearValidators();
            //   resumenNumeric.clearValidators();
            // }
            // resumenDropdown.updateValueAndValidity();
            // resumenNumeric.updateValueAndValidity();
            // ----------------------------------------------------

            const examenSeleccionado = this.lstExamen.find(
              (ex) => ex.value === examenId
            );
            this.mensajeAlerta = `Examen: ${
              examenSeleccionado?.viewValueName || "Desconocido"
            }${mensajeExistencia}`;

            if (this.lstExamenResultadoBase.length === 0) {
              this.sMensaje = "Este examen no tiene campos configurados.";
              this.mensajeAlerta = "Examen no configurable.";
              this.claseAlerta = "alert alert-warning";
            }
          } else {
            this.toastr.error(
              "No se pudieron cargar los campos para este examen."
            );
            this.sMensaje = "Error al cargar campos del examen.";
            this.mensajeAlerta = "Error al cargar campos.";
            this.claseAlerta = "alert alert-danger";
          }
          this.loadingResultFields = false;
          this.cdRef.markForCheck();
        },
        error: (e) => {
          this.saving = false;
          this.messageAlert.alert_close();
          this.messageAlert.alert_error(
            "error",
            "Error de Conexión",
            "No se pudo comunicar con el servidor."
          );
          console.error("Save error:", e);
          this.cdRef.markForCheck();
        },
      });
  }

  // Crea la fila del FormArray
  private crearCampoGroup(
    campoData: ResultadoDto // Usa el DTO completo
  ): FormGroup<ControlsOf<IResultadoCampoForm>> {
    const validators = []; // Campos opcionales

    return this.fb.group({
      // Campos del formulario
      Resultado_Id: [campoData.Resultado_Id || null],
      ExamenCampo_Id: [campoData.ExamenCampo_Id, Validators.required],
      sResResultado: [campoData.sResResultado || "", validators],

      // Datos estáticos (para mostrar en la tabla y usar al guardar)
      sResExamenNombre: [campoData.sResExamenNombre],
      sExaCamValor: [campoData.sExaCamValor],
      nExaCamTipo: [campoData.nExaCamTipo],
      sExaCamTipo: [campoData.sExaCamTipo],
      sExaCamUnidad: [campoData.sExaCamUnidad],
      sExaCamRango: [campoData.sExaCamRango],
      sExaCamDescricion: [campoData.sExaCamDescricion],
      nResEsNumerico: [campoData.nResEsNumerico],
      nResNroOrden: [campoData.nResNroOrden],
      nResProcedimientoId: [campoData.nResProcedimientoId] // <-- Asegúrate que 'ObtenerExamenResultados' devuelva esto
    }) as FormGroup<ControlsOf<IResultadoCampoForm>>;
  }

  // --- Lógica de Guardado ---
  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.error(
        "Por favor, complete todos los resultados requeridos.",
        "Formulario Inválido"
      );
      return;
    }
    const examenIdSeleccionado = +this.form.get("Examen_Id")?.value;
    const allFormValues = this.form.getRawValue();
    const allResultRows = allFormValues.Resultados;

    if (!examenIdSeleccionado || allResultRows.length === 0) {
      this.toastr.warning(
        "Seleccione un examen y asegúrese de que tenga campos cargados.",
        "Advertencia"
      );
      return;
    }

    this.saving = true;
    this.messageAlert.alert_load("Guardando resultados...");

    // 1. Determinar el valor del Resumen General (para Diagnostico_Procedimiento)
    // (Esta lógica ya es correcta)
    let resumenExamenValor: string | number | null = null;
    const camposEditables = allResultRows.filter((r) => r.nExaCamTipo !== 0);

    if (this.lstExamenResultadoBase.length === 1) {
      resumenExamenValor = camposEditables[0].sResResultado;
      console.log("Resumen para SP secundario (si el campo edit es 1):", resumenExamenValor);
    } else if ( this.selectedExamenId === 82 || this.selectedExamenId === 83) {
      resumenExamenValor = allFormValues.ResultadoExamenNumerico;
      console.log("Resumen para SP secundario (si es input numerico):", resumenExamenValor);
    } else if (this.lstExamenResultadoBase.length > 1) {
      resumenExamenValor = allFormValues.ResultadoExamen; // "N" o "P"
      console.log("Resumen para SP secundario (de lo contrario es dropdown):", resumenExamenValor);
    }
    console.log("Valor final del Resumen del Examen:", resumenExamenValor);
    console.log("allResultRows:", allResultRows);
    // 2. Construir la lista para el TVP (para ResultadoLaboratorio)
    const resultadosParaEnviar = allResultRows
      .filter((formRow) => formRow.nExaCamTipo !== 0) // Solo campos editables
      .map((formRow) => {
        const baseData = this.lstExamenResultadoBase.find(
          (b) => b.ExamenCampo_Id === formRow.ExamenCampo_Id
        );
        if (!baseData) return null;

        const resultadoLimpio: ResultadoDto = {
          ...baseData, // Copia los campos estáticos
          Resultado_Id: formRow.Resultado_Id || 0,
          Fua_Id: this.nFua_Id,
          Examen_Id: examenIdSeleccionado,
          sResResultado: formRow.sResResultado,
          nResEsNumerico: baseData.nResEsNumerico,
          nResNroOrden: baseData.nResNroOrden,
          nResEstado: 1,
          ResultadoExamen: resumenExamenValor !== null ? resumenExamenValor.toString() : null
        };
        // ------------------------------

        return resultadoLimpio;
      })
      .filter((item): item is ResultadoDto => item !== null);

    if (resultadosParaEnviar.length === 0) {
      // ... (manejo de error lista vacía)
      return;
    }

    console.log("Datos a enviar (lista limpia):", resultadosParaEnviar);

    // 4. Llamar a la API
    this.apiService
      .query("ResultadoLaboratorio/Guardar", resultadosParaEnviar)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          this.saving = false;
          this.messageAlert.alert_close();
          if (d.headerResponse.resultResponse.Status === eServiceStatus.OK) {
            this.messageAlert.alert_success("success", "Proceso Completado", "El Examen se ha guardado correctamente");
            this.cargarResultadosParaExamen(examenIdSeleccionado);
            this.cargarExamenesAsociadosAlFUA(this.nFua_Id, true);
          } else {
            this.messageAlert.alert_error("error", "Error al Guardar", d.headerResponse.resultResponse.Description);
          }
          this.cdRef.markForCheck();
        },
        error: (e) => {
          this.saving = false;
          this.messageAlert.alert_close();
          this.messageAlert.alert_error("error", "Error de Conexión", "No se pudo comunicar con el servidor.");
          console.error("Save error:", e);
          this.cdRef.markForCheck();
        },
      });
  }

  // --- Carga Datos Paciente (CORREGIDO) ---
  obtenerPacienteFua(id: number): void {
    this.apiService
      .query("FUA/ConsultarxId", { id: id })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          if (
            d.headerResponse.resultResponse.Status === eServiceStatus.OK &&
            d.bodyResponse
          ) {
            const fuaCompleta = d.bodyResponse;
            this.oPacienteFua1 = fuaCompleta.Fua1;
            this.oFua2 = fuaCompleta.Fua2;
            this.oFua3 = fuaCompleta.Fua3;
            // --- CORRECCIÓN: Asigna a 'sEdad' (tu variable) ---
            this.sEdad = this.ObtenerEdad(
              this.oPacienteFua1?.dPerFechaNacimiento
            );
            this.cdRef.markForCheck();
          } else {
            this.toastr.error(
              "No se pudieron cargar los datos del paciente para esta FUA."
            );
          }
        },
        error: (e) => {
          this.toastr.error("Error al cargar datos del paciente.");
          console.error("Error fetching patient data:", e);
        },
      });
  }

  // --- Funciones Utilitarias (sin cambios) ---
  ObtenerEdad(sFechaNac: string | null | undefined): string | null {
    if (!sFechaNac) return null;
    try {
      const birthDate = new Date(sFechaNac);
      if (isNaN(birthDate.getTime())) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      birthDate.setHours(0, 0, 0, 0);
      if (birthDate > today) {
        return null;
      }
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

  regresar(): void {
    this.router.navigate(["/labprocedimientos"]);
  }

  getOpcionesSelect(descripcion: string | null | undefined): string[] {
    return descripcion?.split(",").map((s) => s.trim()) || [];
  }
}

// Interfaz ControlsOf
type ControlsOf<T extends Record<string, any>> = {
  [K in keyof T]: T[K] extends (infer R)[]
    ? FormArray<FormGroup<ControlsOf<R>>>
    : FormControl<T[K]>;
};
