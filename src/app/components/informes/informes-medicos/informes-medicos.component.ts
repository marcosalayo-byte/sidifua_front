import { CommonModule } from "@angular/common";
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
} from "@angular/core";
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  FormControl,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { Cie10DTO } from "./../../../models/cie10-dto";
import { BuscarCIEComponent } from "./../../../modals/diagnostico/buscar-cie/buscar-cie.component";
import { Observable } from "rxjs";
import { IpressDTO } from "./../../../models/ipress-dto";
import { DataListService } from "./../../../services/data-list.service";
import {
  IInformeMedicoForm,
  ITratamientoPrevio,
} from "./../../../models/informe";
import { ApiService } from "./../../../services/api.service";
import { ToastrService } from "ngx-toastr";
import { eServiceStatus } from "../../../models/api-response";
import {
  BuscarExamenesComponent,
  ExamenPrevio,
} from "../../../modals/diagnostico/buscar-examenes/buscar-examenes.component";
import { UserService } from "../../../services/user.service";
import { ConfirmacionComponent } from "./../../../modals/general/confirmacion/confirmacion.component";

// Helper de Tipos
type ControlsOf<T extends Record<string, any>> = {
  [K in keyof T]: FormControl<T[K]>;
};

@Component({
  selector: "app-informes-medicos",
  standalone: true,
  imports: [RouterLink, CommonModule, ReactiveFormsModule],
  templateUrl: "./informes-medicos.component.html",
  styleUrls: ["./informes-medicos.component.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InformesMedicosComponent implements OnInit {
  ipressList$: Observable<IpressDTO[]>;
  dataForm: FormGroup;
  private pacienteId: number | null = null;

  constructor(
    private dataList: DataListService,
    private fb: FormBuilder,
    private api: ApiService,
    private toastr: ToastrService,
    private modal: NgbModal,
    private cd: ChangeDetectorRef,
    private router: Router,
    private usersrv: UserService
  ) {}

  get f() {
    return this.dataForm.controls;
  }

  get tratamientosArray(): FormArray<
    FormGroup<ControlsOf<ITratamientoPrevio>>
  > {
    return this.dataForm.get("tratamientosPrevios") as FormArray<
      FormGroup<ControlsOf<ITratamientoPrevio>>
    >;
  }

  get examenesSeleccionadosArray(): FormArray {
    return this.dataForm.get("examenesSeleccionados") as FormArray;
  }

  ngOnInit(): void {
    this.ipressList$ = this.dataList.getIpressObs();
    this.createForm();
    this.setIpressActual();
    this.dataList.getCurrentIpressObs().subscribe((v) => {
      this.setV("nInformeIpress_Id", v);
    });

    if (this.tratamientosArray.length === 0) {
      this.addTratamiento();
    }
  }

  private setIpressActual() {
    const ipressActual = this.dataList.getCurrentIpress?.() ?? null;
    this.setV("nInformeIpress_Id", ipressActual);
    this.setDisable("nInformeIpress_Id");
  }

  private setV(control: keyof IInformeMedicoForm, value: any) {
    this.dataForm.get(control as string)?.setValue(value);
  }

  private setDisable(control: keyof IInformeMedicoForm) {
    this.dataForm.get(control as string)?.disable();
  }

  createForm() {
    this.dataForm = this.fb.group({
      nInformeIpress_Id: [null as number | null, Validators.required],
      nServicioUnidad: ["", Validators.required],
      dFechaSolicitud: ["", Validators.required],
      nNroExpediente: ["", Validators.required],
      nPerTDI: ["", Validators.required],
      sPerDocumento: ["", Validators.required],
      sPerApellidoPaterno: ["", Validators.required],
      sPerApellidoMaterno: ["", Validators.required],
      sPerPrimerNombre: ["", Validators.required],
      sPerOtrosNombres: [""],
      dPerFechaNacimiento: ["", Validators.required],
      nPerSexo: [null as number | null, Validators.required],
      sPerCelular: [""],
      sPerCorreo: [""],
      sPerHistoriaClinica: [""],
      sDiaCIE10: [""],
      sDiaDescripcion: [""],
      dFechaDiagnostico: [""],
      sComorbilidad1: [""],
      sComorbilidad2: [""],
      sComorbilidad3: [""],
      sResumenClinico: [""],
      sJustificacionClinica: [""],
      criterio1: [false],
      criterio2: [false],
      criterio3: [false],
      criterio4: [false],
      criterio5: [false],
      sDatosLaboratorio: [""],
      examenesSeleccionados: this.fb.array([]),
      sObjetivoClinico: [""],
      sObjetivoSecundario: [""],
      sMedicamentoSolicitado: [""],
      sPresentacionDosisDuracion: [""],
      sViaAdministracion: [""],
      tratamientosPrevios: this.fb.array([]),
    });
  }

  private createTratamientoGroup(): FormGroup<ControlsOf<ITratamientoPrevio>> {
    return this.fb.group({
      sMedicamento: ["", Validators.required],
      sDosis: ["", Validators.required],
      sPeriodoUso: ["", Validators.required],
      sRespuestaMotivo: [""],
    });
  }

  addTratamiento(): void {
    this.tratamientosArray.push(this.createTratamientoGroup());
  }

  removeTratamiento(index: number): void {
    this.tratamientosArray.removeAt(index);
  }

  public buscarPaciente() {
    const tipoDoc = this.dataForm.get("nPerTDI").value;
    const numDoc = this.dataForm.get("sPerDocumento").value;

    if (!numDoc || tipoDoc === null || tipoDoc === "") {
      this.toastr.warning(
        "Por favor, seleccione un tipo e ingrese un número de documento."
      );
      return;
    }

    this.buscarEnBDLocal();
  }

  private buscarEnBDLocal() {
    const body = {
      nPerTDI: parseInt(this.dataForm.get("nPerTDI").value, 10),
      sPerDocumento: this.dataForm.get("sPerDocumento").value,
    };

    // <-- MEJORA: Limpiar datos previos antes de una nueva búsqueda
    this.pacienteId = null;
    this.examenesSeleccionadosArray.clear();

    this.api.query("Persona/BuscarPersonaBD", body).subscribe({
      next: (d) => {
        if (
          d.headerResponse.resultResponse.Status === eServiceStatus.OK &&
          d.bodyResponse != null
        ) {
          const data = d.bodyResponse;
          this.toastr.success("Paciente encontrado en la base de datos.");

          // <-- CORRECCIÓN CRÍTICA: Guardar el ID del paciente
          this.pacienteId = data.Persona_Id;
          this.examenesSeleccionadosArray.clear();

          this.dataForm.patchValue({
            sPerApellidoPaterno: data.sPerApellidoPaterno,
            sPerApellidoMaterno: data.sPerApellidoMaterno,
            sPerPrimerNombre: data.sPerPrimerNombre,
            sPerOtrosNombres: data.sPerOtrosNombres,
            dPerFechaNacimiento: data.dPerFechaNacimiento,
            nPerSexo: data.nPerSexo,
            sPerCelular: data.sPerCelular,
            sPerCorreo: data.sPerCorreo,
            sPerHistoriaClinica: data.sPerHistoriaClinica,
          });

          this.dataForm.get("sPerApellidoPaterno").disable();
          this.dataForm.get("sPerApellidoMaterno").disable();
          this.dataForm.get("sPerPrimerNombre").disable();
          this.dataForm.get("sPerOtrosNombres").disable();
          this.dataForm.get("dPerFechaNacimiento").disable();
          this.dataForm.get("nPerSexo").disable();
          this.dataForm.get("sPerCelular").disable();
          this.dataForm.get("sPerCorreo").disable();
          this.dataForm.get("sPerHistoriaClinica").disable();
        } else {
          this.toastr.warning(
            "No se encontró al paciente. Puede ingresarlo manualmente."
          );

          // <-- MEJORA: Limpiar campos si no se encuentra al paciente
          this.dataForm.patchValue({
            sPerApellidoPaterno: "",
            sPerApellidoMaterno: "",
            sPerPrimerNombre: "",
            sPerOtrosNombres: "",
            dPerFechaNacimiento: "",
            nPerSexo: null,
            sPerCelular: "",
            sPerCorreo: "",
            sPerHistoriaClinica: "",
          });

          this.dataForm.get("sPerApellidoPaterno").enable();
          this.dataForm.get("sPerApellidoMaterno").enable();
          this.dataForm.get("sPerPrimerNombre").enable();
          this.dataForm.get("sPerOtrosNombres").enable();
          this.dataForm.get("dPerFechaNacimiento").enable();
          this.dataForm.get("nPerSexo").enable();
          this.dataForm.get("sPerCelular").enable();
          this.dataForm.get("sPerCorreo").enable();
          this.dataForm.get("sPerHistoriaClinica").enable();
        }
      },
      error: (err) => {
        this.pacienteId = null; // <-- MEJORA: Limpiar ID en caso de error
        if (err.status === 404) {
          this.toastr.info("No se encontró al paciente en la base de datos.");
        } else {
          console.error("Error al buscar en BD local", err);
          this.toastr.error("Ocurrió un error al buscar en la base de datos.");
        }
      },
    });
  }
  public buscarDiagnosticoPrincipal(): void {
    const modalRef = this.modal.open(BuscarCIEComponent, { size: "lg" });

    modalRef.result.then(
      (cie10: Cie10DTO) => {
        if (cie10) {
          this.dataForm.patchValue({
            sDiaCIE10: cie10.sCieCodigo,
            sDiaDescripcion: cie10.sCieDescripcion,
          });
          this.toastr.success("Diagnóstico seleccionado.");
        }
      },
      (reason) => {
        console.log(`Búsqueda de CIE-10 cancelada: ${reason}`);
      }
    );
  }

  public abrirModalBusquedaExamenes(): void {
    if (!this.pacienteId) {
      this.toastr.warning(
        "Primero debe buscar y encontrar un paciente.",
        "Atención"
      );
      return;
    }

    const modalRef = this.modal.open(BuscarExamenesComponent, { size: "xl" });
    modalRef.componentInstance.personaId = this.pacienteId;

    modalRef.result
      .then((examenesSeleccionados: ExamenPrevio[]) => {
        if (examenesSeleccionados && examenesSeleccionados.length > 0) {
          examenesSeleccionados.forEach((examen) => {
            this.addExamenAlFormulario(examen);
          });
          this.toastr.success(
            `${examenesSeleccionados.length} examen(es) adjuntado(s).`
          );
          this.cd.markForCheck();
        }
      })
      .catch(() => {}); // Manejar el cierre del modal sin selección
  }

  private addExamenAlFormulario(examen: ExamenPrevio): void {
    const examenGroup = this.fb.group({
      Procedimiento_Id: [examen.Procedimiento_Id],
      sPrcCodigo: [examen.sPrcCodigo],
      sPrcNombre: [examen.sPrcNombre],
      // CORRECCIÓN: Alineamos el nombre con el DTO del backend
      sResultado: ["", Validators.required],
    });
    this.examenesSeleccionadosArray.push(examenGroup);
  }

  public removerExamen(index: number): void {
    this.examenesSeleccionadosArray.removeAt(index);
  }

  public agregarExamenManualmente(): void {
    const examenGroup = this.fb.group({
      // Usamos 0 para indicar que es una entrada manual, no de la base de datos.
      // Esto es clave para la lógica [readonly] en el HTML.
      Procedimiento_Id: [0],

      // Campos en blanco para que el usuario los llene
      sPrcCodigo: ["", Validators.required],
      sPrcNombre: ["", Validators.required],
      sResultado: ["", Validators.required],
    });

    this.examenesSeleccionadosArray.push(examenGroup);

    // Como usamos OnPush, notificamos a Angular que debe actualizar la vista.
    this.cd.markForCheck();

    this.toastr.info("Se añadió una fila para ingreso manual.");
  }

  public guardarInforme(): void {
    // Primero, validamos que el formulario esté completo
    if (this.dataForm.invalid) {
      // Marcamos todos los campos como "tocados" para que muestren sus errores de validación
      this.dataForm.markAllAsTouched();
      this.toastr.error(
        "Por favor, complete todos los campos requeridos.",
        "Formulario Inválido"
      );
      return;
    }

    // Usamos getRawValue() para obtener TODOS los valores del formulario,
    // incluyendo los campos deshabilitados (como los datos del paciente).
    const formValue = this.dataForm.getRawValue();

    // Construimos el objeto 'body' que enviaremos al backend.
    // Debe coincidir con tu DTO 'InformeMedicoCrear'.
    const informePayload = {
      // Datos del formulario principal
      Persona_Id: this.pacienteId,
      nInformeIpress_Id: formValue.nInformeIpress_Id,
      nServicioUnidad: formValue.nServicioUnidad,
      dFechaSolicitud: formValue.dFechaSolicitud,
      nNroExpediente: formValue.nNroExpediente,
      sPerCelular: formValue.sPerCelular,
      sPerCorreo: formValue.sPerCorreo,
      sPerHistoriaClinica: formValue.sPerHistoriaClinica,
      sDiaCIE10: formValue.sDiaCIE10,
      sDiaDescripcion: formValue.sDiaDescripcion,
      dFechaDiagnostico: formValue.dFechaDiagnostico,
      sComorbilidad1: formValue.sComorbilidad1,
      sComorbilidad2: formValue.sComorbilidad2,
      sComorbilidad3: formValue.sComorbilidad3,
      sResumenClinico: formValue.sResumenClinico,
      sJustificacionClinica: formValue.sJustificacionClinica,
      criterio1: formValue.criterio1,
      criterio2: formValue.criterio2,
      criterio3: formValue.criterio3,
      criterio4: formValue.criterio4,
      criterio5: formValue.criterio5,
      sObjetivoClinico: formValue.sObjetivoClinico,
      sObjetivoSecundario: formValue.sObjetivoSecundario,
      sMedicamentoSolicitado: formValue.sMedicamentoSolicitado,
      sPresentacionDosisDuracion: formValue.sPresentacionDosisDuracion,
      sViaAdministracion: formValue.sViaAdministracion,
      nUsuarioCreacion_Id: this.usersrv.getUserId(),

      // Listas con el nombre correcto en PascalCase
      TratamientosPrevios: formValue.tratamientosPrevios,
      ExamenesSeleccionados: formValue.examenesSeleccionados,
    };
    console.log("Payload a enviar:", informePayload);
    // Llamamos al endpoint del backend
    this.api.query("FUA/GuardarInformeMedico", informePayload).subscribe({
      next: (res) => {
        if (res.headerResponse.resultResponse.Status === eServiceStatus.OK) {
          this.toastr.success("Informe médico guardado exitosamente.", "Éxito");
          // Redirigimos al usuario a la lista de informes tras guardar
          this.router.navigate(["/informes"]);
        } else {
          // Si el backend devuelve un error controlado
          this.toastr.error(
            res.headerResponse.resultResponse.Description,
            "Error al Guardar"
          );
        }
      },
      error: (err) => {
        console.error("Error al guardar el informe:", err);
        this.toastr.error(
          "Ocurrió un error de conexión al guardar el informe."
        );
      },
    });
  }

  confirmCancel() {
    const modal = this.modal.open(ConfirmacionComponent);

    modal.componentInstance.description = "¿Seguro que desea cancelar?";
    modal.result.then((confirm: boolean) => {
      if (confirm) {
        this.router.navigate(["/fua"]);
      }
    });
  }
}
