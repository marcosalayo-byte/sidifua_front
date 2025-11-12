import { Component, OnInit, Input, OnDestroy, inject, ChangeDetectionStrategy, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl, FormArray } from '@angular/forms'; // Tipado y Módulo
import { CommonModule } from '@angular/common'; // Para directivas
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap'; // Para ngbTooltip
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'; // Para iconos
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MessageAlertService } from '../../../services/message-alert.service';
import { ValidatorToolsService } from '../../../services/validator-tools.service';
import { ApiService } from '../../../services/api.service';
import { FuaAprobacionDTO } from '../../../models/fua-item-dto';
import { eServiceStatus } from '../../../models/api-response';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user.service';

interface IAprobacionForm {
  nFuaAceptacion: number;
  sFuaAceptacionComentario: string;
  obsCriterio1?: boolean; // Checkbox 1
  obsCriterio2?: boolean; // Checkbox 2
  obsCriterio3?: boolean; // Checkbox 3
  obsCriterio4?: boolean; // Checkbox 4
  obsCriterio5?: boolean; // Checkbox 5
}

@Component({
  standalone: true, // <-- CONVERTIDO A STANDALONE
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbTooltipModule,
    FontAwesomeModule
  ],
  selector: 'app-fua-aprobar',
  templateUrl: './fua-aprobar.component.html',
  styleUrls: ['./fua-aprobar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush // Añadido para optimizar
})
export class FuaAprobarComponent implements OnInit, OnDestroy, OnChanges {

  @Input() IdFua: number;
  @Input() isBloquearDiv: boolean;
  @Input() nFuaAceptacionActual: number = 0;
  @Input() sFuaAceptacionComentarioActual: string = '';
  @Input() obsCriterio1Actual: boolean = false;
  @Input() obsCriterio2Actual: boolean = false;
  @Input() obsCriterio3Actual: boolean = false;
  @Input() obsCriterio4Actual: boolean = false;
  @Input() obsCriterio5Actual: boolean = false;

  form: FormGroup<ControlsOf<IAprobacionForm>>; // Formulario tipado

  private destroy$ = new Subject<void>();

  private fb = inject(FormBuilder);
  private vt = inject(ValidatorToolsService);
  private apiService = inject(ApiService);
  private messageAlert = inject(MessageAlertService);
  private router = inject(Router);
  private cdRef = inject(ChangeDetectorRef);
  private usersrv = inject(UserService);

  constructor() { }

  ngOnInit(): void {
    this.form = this.fb.group({
      nFuaAceptacion: new FormControl(this.nFuaAceptacionActual ?? 0, { nonNullable: true }),
      sFuaAceptacionComentario: new FormControl(this.sFuaAceptacionComentarioActual ?? '', { nonNullable: true }),
      obsCriterio1: new FormControl(this.obsCriterio1Actual ?? false, { nonNullable: true }),
      obsCriterio2: new FormControl(this.obsCriterio2Actual ?? false, { nonNullable: true }),
      obsCriterio3: new FormControl(this.obsCriterio3Actual ?? false, { nonNullable: true }),
      obsCriterio4: new FormControl(this.obsCriterio4Actual ?? false, { nonNullable: true }),
      obsCriterio5: new FormControl(this.obsCriterio5Actual ?? false, { nonNullable: true }),
    }) as FormGroup<ControlsOf<IAprobacionForm>>;

    this.porDefecto();
  }

  get esObservado(): boolean {
    // El valor '2' corresponde a "Observado" en tu <select>
    return this.form.get('nFuaAceptacion').value == 2;
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Si el formulario ya existe y los datos de entrada cambian, actualiza el formulario
    if (this.form && (changes.nFuaAceptacionActual || changes.sFuaAceptacionComentarioActual)) {
      this.form.patchValue({
        nFuaAceptacion: this.nFuaAceptacionActual,
        sFuaAceptacionComentario: this.sFuaAceptacionComentarioActual,
        // Cargar también el estado de los checkboxes
        obsCriterio1: this.obsCriterio1Actual,
        obsCriterio2: this.obsCriterio2Actual,
        obsCriterio3: this.obsCriterio3Actual,
        obsCriterio4: this.obsCriterio4Actual,
        obsCriterio5: this.obsCriterio5Actual,
      });
      this.cdRef.markForCheck();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  porDefecto() {
    // Asegúrate de que tu servicio vt.subsForceUpper maneje FormControls
    this.vt.subsForceUpper(this.form.get('sFuaAceptacionComentario'));
  }

  guardarAprobacion() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (this.esObservado && this.form.get('sFuaAceptacionComentario').hasError('required')) {
        this.messageAlert.alert_error('error', 'Campo Requerido', 'El comentario es obligatorio si el estado es "Observado".');
      }
      return;
    }

    // Usar getRawValue() para obtener valores
    const formValue = this.form.getRawValue();

    const aprobacionPayload: any = {
      Fua_Id: this.IdFua,
      nFuaAceptacion: +formValue.nFuaAceptacion,

      // --- CORRECCIÓN FINAL ---
      // 1. Añade el ID del usuario de auditoría
      nFuaAceptacionUsuario_Id: this.usersrv.getUserId(),

      // 2. Limpia los campos si no es "Observado"
      sFuaAceptacionComentario: this.esObservado ? formValue.sFuaAceptacionComentario : '',
      obsCriterio1: this.esObservado ? formValue.obsCriterio1 : false,
      obsCriterio2: this.esObservado ? formValue.obsCriterio2 : false,
      obsCriterio3: this.esObservado ? formValue.obsCriterio3 : false,
      obsCriterio4: this.esObservado ? formValue.obsCriterio4 : false,
      obsCriterio5: this.esObservado ? formValue.obsCriterio5 : false,
    };

    this.registrarAprobacion(aprobacionPayload);
  }

  registrarAprobacion(aprobacion: FuaAprobacionDTO | any){ // Acepta 'any' por los campos extra
      this.messageAlert.alert_load('Espere porfavor...');

      this.apiService.query('FUA/GuardarAprobacion', aprobacion).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (d) => {
          let result = d.headerResponse.resultResponse;
          if(result.Status == eServiceStatus.OK){
            this.messageAlert.alert_close();
            this.messageAlert.alert_success('success','Proceso','Se ha guardado la aprobación de la fua correctamente');
            this.router.navigate(['/auditoria']);
          } else {
            this.messageAlert.alert_error('error','Error..!', d.headerResponse.resultResponse.Description);
          }
        },
        error: (e) => {
           this.messageAlert.alert_close();
           this.messageAlert.alert_error('error', 'Error de Conexión', 'No se pudo comunicar con el servidor.');
           console.error(e);
        }
      });
  }
}

// Interfaz ControlsOf (necesaria para tipado)
type ControlsOf<T extends Record<string, any>> = {
  [K in keyof T]: T[K] extends (infer R)[]
      ? FormArray<FormGroup<ControlsOf<R>>>
      : FormControl<T[K]>;
};
