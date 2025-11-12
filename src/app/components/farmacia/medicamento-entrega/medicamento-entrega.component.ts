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
import { CommonModule, DatePipe, Location } from "@angular/common"; // Importar Location
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { NgbTooltipModule } from "@ng-bootstrap/ng-bootstrap";

import { ApiService } from "../../../services/api.service";
import { eServiceStatus } from "../../../models/api-response"; // Importar eServiceStatus
import { MessageAlertService } from "../../../services/message-alert.service";
import { UserService } from "../../../services/user.service";
import { ToastrService } from "ngx-toastr";
import { Subject, forkJoin } from "rxjs";
import { takeUntil } from "rxjs/operators";

// --- Interfaces ---

// DTO que se recibe de la API (de pa_ObtenerMedicamentosPorFUA)
interface MedicamentoCargaDto {
  DiaMedicamento_Id: number;
  diagnostico_Id: number;
  medicamento_Id: number;
  sMedCodigoSISMED: string;
  sMedNombre: string;
  sMedPresentacion: string;
  sMedConcentracion: string;
  nDiaMedPrescripcion: number;
  nDiaMedEntregado: number; // El SP SÍ devuelve esto
  cantidadPendiente?: number; // Opcional, lo calcularemos
  estaCompleto?: boolean; // Opcional, lo calcularemos
}

// Interfaz para la FILA del FormArray
interface IMedicamentoFormRow {
  // --- Campos Estáticos ---
  diaMedicamentoId: number;
  sMedNombre: string;
  sMedPresentacion: string;
  sMedConcentracion: string;
  nPrescrito: number;
  nEntregadoActual: number; // Calculado
  nPendiente: number;
  estaCompleto: boolean; // Calculado
  // --- Control Editable ---
  nEntregarAhora: number | null;
}

// Interfaz para el FormGroup principal
interface IDispensarForm {
  medicamentos: IMedicamentoFormRow[];
}

// DTO para el payload de guardado (para el TVP)
interface DispensacionItemDto {
  diaMedicamento_Id: number;
  cantidadEntregada: number;
}

// DTO para el payload COMPLETO (POST /api/dispensacion/guardar)
interface GuardarDispensacionRequest {
  usuario_Id: number;
  medicamentos: DispensacionItemDto[];
}

@Component({
  selector: "app-medicamento-entrega",
  templateUrl: "./medicamento-entrega.component.html",
  styleUrls: ["./medicamento-entrega.component.css"],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    FontAwesomeModule,
    NgbTooltipModule,
  ],
  providers: [DatePipe],
})
export class MedicamentoEntregaComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private messageAlert = inject(MessageAlertService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private cdRef = inject(ChangeDetectorRef);
  private toastr = inject(ToastrService);
  private location = inject(Location);

  loading = true; // Inicia cargando
  saving = false;
  sMensaje: string = "";
  form: FormGroup<ControlsOf<IDispensarForm>>;

  nFua_Id: number | null = null;
  nUsuario_Id: number | null = null;

  oPacienteFua1: any = null;
  oFua3: any = null;
  sEdad: string | null = null; // Tu variable
  fechaSistema: Date = new Date();

  private destroy$ = new Subject<void>();

  constructor() {
    this.form = this.fb.group({
      medicamentos: this.fb.array<FormGroup<ControlsOf<IMedicamentoFormRow>>>(
        []
      ),
    }) as FormGroup<ControlsOf<IDispensarForm>>;
  }

  ngOnInit(): void {
    this.nUsuario_Id = this.userService.getUserId(); // Asigna el ID de usuario
    const fuaIdStr = this.route.snapshot.paramMap.get("fuaId");
    console.log("fuaId from route:", fuaIdStr);
    if (fuaIdStr) {
      this.nFua_Id = parseInt(fuaIdStr, 10);
      this.obtenerPacienteFua(this.nFua_Id);
      this.cargarMedicamentos(this.nFua_Id);
    } else {
      this.toastr.error(
        "No se proporcionó el ID de FUA necesario en la ruta.",
        "Error de Ruta"
      );
      this.router.navigate(["/medicamentos/lista"]); // Ruta a la lista
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get medicamentosArray(): FormArray<
    FormGroup<ControlsOf<IMedicamentoFormRow>>
  > {
    return this.form.get("medicamentos") as FormArray<
      FormGroup<ControlsOf<IMedicamentoFormRow>>
    >;
  }

  cargarMedicamentos(fuaId: number): void {
    this.loading = true;
    this.sMensaje = "Cargando prescripciones...";
    this.medicamentosArray.clear();
    this.cdRef.markForCheck();

    // --- CORRECCIÓN DE LÓGICA DE CARGA ---
    const endpoint = "Medicamento/ObtenerMedicamentosPorFua"; // Endpoint que usa 'pa_ObtenerMedicamentosPorFUA'
    const body = { Fua_Id: fuaId }; // El SP espera @Fua_Id (C# lo mapea)

    this.apiService
      .query(endpoint, body)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          // 'd' es la respuesta estándar de ApiService: { headerResponse: ..., bodyResponse: ... }
          const result = d.headerResponse.resultResponse;
          const medicamentos: MedicamentoCargaDto[] = d.bodyResponse; // El bodyResponse ES el array

          console.log("Medicamentos API result (bodyResponse):", medicamentos);

          // Verifica la respuesta estándar del ApiService
          if (result.Status === eServiceStatus.OK && Array.isArray(medicamentos)) {

            if (medicamentos.length === 0) {
              this.sMensaje = "Esta FUA no tiene medicamentos prescritos.";
              this.toastr.info(this.sMensaje);
            } else {
              medicamentos.forEach((med) => {
                this.medicamentosArray.push(this.crearMedicamentoGroup(med));
              });
              this.sMensaje = ""; // Limpia el mensaje si hay datos
            }
          } else {
            // El backend devolvió un error en la respuesta estándar
            this.toastr.error(
              result.Description || "No se pudieron cargar las prescripciones."
            );
            this.sMensaje = "Error al cargar datos.";
          }
          // ----------------------------------------------

          this.loading = false;
          this.cdRef.markForCheck();
        },
        error: (e) => {
          // Error de HTTP (500, 404, etc.)
          this.sMensaje = "Ocurrió un error al cargar las prescripciones.";
          this.toastr.error("Error de conexión al cargar datos.", "Error");
          console.error("Error loading medicines:", e);
          this.loading = false;
          this.cdRef.markForCheck();
        },
      });
  }

  private crearMedicamentoGroup(
    med: MedicamentoCargaDto
  ): FormGroup<ControlsOf<IMedicamentoFormRow>> {
    // Calcula los campos basados en el DTO de carga
    const nPrescrito = Math.floor(med.nDiaMedPrescripcion || 0);
    const nEntregado = Math.floor(med.nDiaMedEntregado || 0); // Usa el DTO que viene
    const nPendiente = nPrescrito - nEntregado;

    const nMaximoAEntregar = nPendiente < 0 ? 0 : nPendiente;
    const estaCompleto = nPendiente <= 0; // Se calcula aquí

    return this.fb.group({
      // Campos Estáticos
      diaMedicamentoId: [med.DiaMedicamento_Id],
      sMedNombre: [med.sMedNombre],
      sMedPresentacion: [med.sMedPresentacion],
      sMedConcentracion: [med.sMedConcentracion],
      nPrescrito: [nPrescrito],
      nEntregadoActual: [nEntregado],
      nPendiente: [nPendiente],
      estaCompleto: [estaCompleto], // Guardamos el valor calculado

      // Campo Editable
      nEntregarAhora: new FormControl(0, [
        Validators.required,
        Validators.min(0),
        Validators.max(nMaximoAEntregar),
        Validators.pattern(/^-?\d+$/), // Solo enteros
      ]),
    }) as FormGroup<ControlsOf<IMedicamentoFormRow>>;
  }

  guardarDispensacion(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.error(
        "Uno o más campos tienen un valor inválido (solo se permiten enteros).",
        "Formulario Inválido"
      );
      return;
    }

    const formValues = this.form.getRawValue().medicamentos;
    console.log("Formulario de dispensación:", formValues);
    const payloadItems: DispensacionItemDto[] = formValues
      .filter((med) => med.nEntregarAhora > 0)
      .map((med) => ({
        diaMedicamento_Id: med.diaMedicamentoId,
        cantidadEntregada: Math.floor(med.nEntregarAhora),
      }));
      console.log("Items para dispensación:", payloadItems);

    if (payloadItems.length === 0) {
      this.toastr.info(
        "No se ha ingresado ninguna cantidad para dispensar.",
        "Sin cambios"
      );
      return;
    }

    this.saving = true;
    this.messageAlert.alert_load("Guardando dispensación...");

    // Payload que coincide con tu API (POST /api/dispensacion/guardar)
    const payload: GuardarDispensacionRequest = {
      usuario_Id: this.nUsuario_Id,
      medicamentos: payloadItems,
    };

    console.log("Payload de dispensación:", payload);

    this.apiService
      .query("Medicamento/GuardarDispensacion", payload) // Endpoint corregido (sin /api/)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (d) => {
          this.saving = false;
          this.messageAlert.alert_close();

          // --- LÓGICA DE RESPUESTA CORREGIDA ---
          const result = d.headerResponse.resultResponse; // Respuesta estándar

          if (result.Status === eServiceStatus.OK) {
            this.toastr.success(
              result.Description || "Dispensación guardada exitosamente."
            );
            this.cargarMedicamentos(this.nFua_Id); // Recarga los datos
          } else {
            this.toastr.error(result.Description || "Error al Guardar");
          }
          // --------------------------------------

          this.cdRef.markForCheck();
        },
        error: (e) => {
          this.saving = false;
          this.messageAlert.alert_close();
          this.toastr.error(
            "No se pudo comunicar con el servidor.",
            "Error de Conexión"
          );
          console.error("Save error:", e);
          this.cdRef.markForCheck();
        },
      });
  }

  // --- Funciones auxiliares (Copiadas de examen-datos) ---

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
            this.oFua3 = fuaCompleta.Fua3;
            this.sEdad = this.ObtenerEdad( // Asigna a sEdad (tu variable)
              this.oPacienteFua1?.dPerFechaNacimiento
            );
            this.cdRef.markForCheck();
          } else {
            this.toastr.error("No se pudieron cargar los datos del paciente.");
          }
        },
        error: (e) => {
          this.toastr.error("Error al cargar datos del paciente.");
        },
      });
  }

  ObtenerEdad(sFechaNac: string | null | undefined): string | null {
    // ... (Tu función de edad es correcta) ...
    if (!sFechaNac) return null;
    try {
      const birthDate = new Date(sFechaNac);
      if (isNaN(birthDate.getTime())) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      birthDate.setHours(0, 0, 0, 0);
      if (birthDate > today) { return null; }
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
      if (years >= 1) { return years === 1 ? "1 año" : `${years} años`; }
      if (months >= 1) { return months === 1 ? "1 mes" : `${months} meses`; }
      return days === 1 ? "1 día" : `${days} días`;
    } catch (e) {
      console.error("Error al calcular edad:", e);
      return null;
    }
  }

  regresar(): void {
    this.location.back();
  }
}

// Interfaz ControlsOf
type ControlsOf<T extends Record<string, any>> = {
  [K in keyof T]: T[K] extends (infer R)[]
    ? FormArray<FormGroup<ControlsOf<R>>>
    : FormControl<T[K]>;
};

