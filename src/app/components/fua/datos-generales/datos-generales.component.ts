// CORRECCIÓN: Se importa OnDestroy, Subject y takeUntil
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, ValidationErrors, Validators } from '@angular/forms';
import { NgbCalendar, NgbDateAdapter, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from './../../../services/api.service';
import { eModulo, UserDTO } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';
import { DataListService } from './../../../services/data-list.service';
import { IpressDTO } from './../../../models/ipress-dto';
// CORRECCIÓN: Se importa Subject
import { Observable, Subject } from 'rxjs';
// CORRECCIÓN: Se importa takeUntil
import { distinctUntilChanged, takeUntil } from 'rxjs/operators'
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { CodPrestacionDTO } from './../../../models/cod-prestacion-dto';
import { SisInfoComponent } from './../../../modals/sis/sis-info/sis-info.component';
import { FuaDTO } from './../../../models/fua-item-dto';
import { eServiceStatus } from '../../../models/api-response';
import Swal from 'sweetalert2';
import { differenceInCalendarYears, isValid, parse, format, parseISO, isBefore, subYears } from 'date-fns';


@Component({
  selector: 'app-datos-generales',
  templateUrl: './datos-generales.component.html',
  styleUrls: ['./datos-generales.component.css']
})
// CORRECCIÓN: Se implementa OnDestroy
export class DatosGeneralesComponent implements OnInit, OnDestroy {

  // @Input() habilitarDiv : boolean;

  @Output() listen_sexo = new EventEmitter<number>();

  /*18-08-2023
  =============================================================*/
  @Input() parentForm: UntypedFormGroup;
  @Output() edadCalculated = new EventEmitter<number>();

  @Output() listen_saludMaterna = new EventEmitter<number>();
  //=============================================================

  user$: Observable<UserDTO>;
  ipressList$: Observable<IpressDTO[]>;
  codPrestacionList$: Observable<CodPrestacionDTO[]>;

  fua$: Observable<FuaDTO>;

  // CORRECCIÓN: Se añade un Subject para gestionar la destrucción de suscripciones
  private destroy$ = new Subject<void>();

  private id_personal_oferta_flexible = 3;
  private id_tipo_atencion_referencia = 2;
  private id_tdi_no_tiene_dni = 1;
  private id_tdi_dni = 1;
  private id_sexo_femenino = 2;
  private id_salud_materna_na = 0;

  private id_tipo_concepto_cobertura_extraordinaria = 2;
  private id_tipo_concepto_carta_garantia = 3;
  private id_tipo_destino_referido_contrareferido = [4, 5, 6, 7];
  private id_tipo_destino_fallecido = 8;

  //para visualizar institucion educativa
  view_IE = new UntypedFormControl(false);

  //para visualizar reporte vinculado
  view_RV = new UntypedFormControl(false);

  foundSIS: boolean = false;

  dataForm: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    private ngbCalendar: NgbCalendar,
    private dateAdapter: NgbDateAdapter<string>,
    private usersrv: UserService,
    private api: ApiService,
    private toastr: ToastrService,
    private dataList: DataListService,
    private vt: ValidatorToolsService,
    private modal: NgbModal,
    private cdRef: ChangeDetectorRef
  ) {
    // this.setupFechaNacimientoChangeSubscription();
  }

  // CORRECCIÓN: Se añade el método ngOnDestroy
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get f() { return this.dataForm.controls; }

  ngOnInit(): void {

    this.ipressList$ = this.dataList.getIpressObs();
    this.user$ = this.usersrv.getUserObs();
    this.codPrestacionList$ = this.dataList.getCodPrestacionObs();


    this.dataForm = this.fb.group({
      //control
      nPersona_Id: [0],//ESTO VA?
      nFuaEstado: [1],
      nFuaUsuario_Id: [1],

      //ID
      Fua_Id: [0],

      //cabecera
      sFuaNro1: ['', Validators.required],//POR DEFECTO 180
      sFuaNro2: ['', Validators.required],//POR DEFECTO 180
      // sFuaNro2: [(new Date()).getFullYear().toString().substr(2,2)],//ANIO
      sFuaNro3: [''],

      //institucion educativa
      sFuaIE: [''],
      sFuaIECodigo: [''],
      nFuaIENivel_Id: [0],
      sFuaIESeccion: [''],
      nFuaTurno: [0],

      //datos generales
      nFuaIpress_Id: [0, Validators.required],//1
      nFuaPersonaldeAtencion: [1],
      sFuaOfertaFlexible: [''],
      nFuaLugarAtencion: [1],
      nFuaTipoAtencion: [1],
      nFuaReferenciaIpress_Id: [0],
      sFuaNroHojaReferencia: [''],

      //datos asegurado
      nPerTDI: [this.id_tdi_dni, Validators.required],
      // sPerDocumento: ['', [Validators.required, Validators.minLength(8)]],//test                     jlru 04-07-2023
      sPerDocumento: ['', [Validators.required]],//test

      sFUADisaAsegurado: [''],
      sFuaTipoFormato: [''],
      sFuaNroContrato: [''],
      sFuaCorrelativo: [''],
      sFuaTable: [''],
      sFuaIdNumReg: [''],
      sFuaIdUbigeo: [''],
      sFuaCodAseguradora: [''],
      sFuaNumAsegurado: [''],
      sFuaNumeroAsegurado: [''],
      sFuaOtraIAFAS: ['', this.vt.alfanumericWithSpaces],
      sFuaCodOtraIAFAS: [''],
      sPerApellidoPaterno: ['', Validators.required],//test
      sPerApellidoMaterno: ['', Validators.required],//test
      sPerPrimerNombre: ['', Validators.required],//test
      sPerOtrosNombres: [''],
      sFuaHistoriaClinica: [''],
      sFuaEtnia: [''],
      nPerSexo: [1],
      nFuaSaludMaterna: [0],
      // dPerFechaNacimiento: [null, [Validators.required, this.vt.dateFormat,this.ValidarfechaNacimiento]],
      dPerFechaNacimiento: [null, Validators.required],
      dPerFechaAfiliacion: [null],

      // [Validators.required, this.fechaNacimientoValidator, this.dateFormatValidator]
      // dPerFechaNacimiento: [null, [Validators.required]],
      dFuaFechaProbableParto: [null, this.vt.dateFormat],
      dFuaFechaParto: [null, this.vt.dateFormat],
      dPerFechaFallecimiento: [null, this.vt.dateFormat],
      sFuaDNIRN1: ['', [Validators.maxLength(8)]],
      sFuaDNIRN2: ['', [Validators.maxLength(8)]],
      sFuaDNIRN3: ['', [Validators.maxLength(8)]],


      //datos atencion
      dFUAFechaAtencion: ['', [Validators.required, this.vt.dateFormat]],
      dFuaHoraAtencion: ['', Validators.required],
      sFUAUPS: [''],
      nFUAPrestacion_Id: [1, Validators.required],//0 CODIGO PRESTACIONAL REQUERIDO

      sFuaCodPrestacionalAdicionales: [''],
      sFuaRepVinculadoCodigo: [''],
      sFuaRepVinculadoFUAVincular: [''],
      dFuaHosFechaIngreso: [null, this.vt.dateFormat],
      dFuaHosFechaAlta: [null, this.vt.dateFormat],
      dFuaHosFechaCorteAdm: [null, this.vt.dateFormat],

      //concepto prestacional
      nFUAConceptoPrestacional: [1, Validators.required],
      sFUACENoAutorizacion: [''],
      nFUACEMonto: [0],
      sFUACGNoAutorizacion: [''],
      nFUACGMonto: [0],

      //destino del asegurado
      nFuaDelDestino: [1, Validators.required],
      nFuaContrarefiereIpress_Id: [0],
      sFuaCotrarefiereHoja: [''],
      NumeroAutorizacion: ['']
    })

    // this.obtenerEdadParent_Init();
    this.setDefaults();
    //18-08-2023
    this.obtenerEdadParent_Init();

    // CORRECCIÓN: Se añade takeUntil
    this.user$.pipe(takeUntil(this.destroy$)).subscribe((u) => {
      if (u == null) return;
      this.setV('nFuaUsuario_Id', u.param1);
    })
    this.setV('nFuaIpress_Id', this.dataList.getCurrentIpress());
    // CORRECCIÓN: Se añade takeUntil
    this.dataList.getCurrentIpressObs().pipe(takeUntil(this.destroy$)).subscribe((v) => {
      this.setV('nFuaIpress_Id', v);
    })
    /*Permite llenar el codigo*/
    // CORRECCIÓN: Se añade takeUntil
    this.dataList.getSelectIpressObs().pipe(takeUntil(this.destroy$)).subscribe((v) => {
      if (v == null) return;
      //  console.log(this.dataList,'probando');
      //  console.log(v,'probando');
      // this.setV('sFuaNro1',v.viewValue2);
      this.ObtenerNroMaximo(v.viewValue2);
    })

  }

  setDefaults() {

    /*JLRU : 18-08-202
    ================================================================================
    Se obtuvo el valor por defecto de los controles                [DATOS-GENERALES]
    sexo        : Radio =>  El valor obtenido se le asigno al listener listen_sexo.
    SaludMaterna: Radio =>  El valor obtenido se le asigno al listener listen_saludMaterna.
    ================================================================================
    */

    let nSexo = this.get('nPerSexo').value;
    if (nSexo) {

      switch (nSexo) {
        case 1:
          this.setDisable('nFuaSaludMaterna', 0);
          break;
        case 2:

      }
      // console.log('[DATOS-GENERALES]: Obtener el valor  seleccionado del control sexo - evento Init ', nSexo);
      this.listen_sexo.emit(nSexo);

    }

    let valorFuaSaludMaterna = this.get('nFuaSaludMaterna').value;
    if (valorFuaSaludMaterna >= 0) {
      console.log('[DATOS-GENERALES]: Obtener el valor  seleccionado del control salud materna - evento Init ', valorFuaSaludMaterna);
      this.listen_saludMaterna.emit(valorFuaSaludMaterna);
    }
    /*=============================================================================*/


    //FORZANDO TIPO DE DATOS
    this.vt.subsForceNumeric([
      // this.get('sFuaNro3'),
      this.get('sPerDocumento'),
      this.get('sFUADisaAsegurado'),
      this.get('sFuaNumeroAsegurado'),
      this.get('sFuaDNIRN1'),
      this.get('sFuaDNIRN2'),
      this.get('sFuaDNIRN3')
    ]);
    this.vt.subsForceFloat([
      this.get('nFUACEMonto'),
      this.get('nFUACGMonto')
    ]);
    this.vt.subsForceAlfanumericWithSpaces([
      this.get('sFuaOfertaFlexible'),
      this.get('sFuaOtraIAFAS'),
      this.get('sFuaCodOtraIAFAS'),
      this.get('sPerApellidoPaterno'),
      this.get('sPerApellidoMaterno'),
      this.get('sPerPrimerNombre'),
      this.get('sPerOtrosNombres'),
      this.get('sFuaHistoriaClinica'),
      this.get('sFuaEtnia'),
      this.get('sFUAUPS'),
      this.get('sFuaCodPrestacionalAdicionales'),
      this.get('sFuaRepVinculadoCodigo'),
      this.get('sFuaRepVinculadoFUAVincular'),
      this.get('sFUACENoAutorizacion'),
      this.get('sFUACGNoAutorizacion'),
      this.get('sFuaCotrarefiereHoja'),
    ]);
    this.vt.subsForceUpper([
      this.get('sPerApellidoPaterno'),
      this.get('sPerApellidoMaterno'),
      this.get('sPerPrimerNombre'),
      this.get('sFuaNumAsegurado'),
      this.get('sPerOtrosNombres')
    ]);
    //===================================================================

    //DATOS GENERALES
    this.setDisable('nFuaIpress_Id'); //JLRU
    this.setDisable('sFuaOfertaFlexible');
    // CORRECCIÓN: Se añade takeUntil
    this.get('nFuaPersonaldeAtencion').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      if (value == this.id_personal_oferta_flexible) {
        if (this.perGeneral()) {
          this.setEnable('sFuaOfertaFlexible');
        }
      } else {
        this.setDisable('sFuaOfertaFlexible');
      }
      this.checkIsOfertaFlexibleOrReferencia();
    })

    //this.setDisable(['nFuaReferenciaIpress_Id','sFuaNroHojaReferencia']);
    this.setDisable('nFuaReferenciaIpress_Id', 0);
    this.setDisable('sFuaNroHojaReferencia');
    // CORRECCIÓN: Se añade takeUntil
    this.get('nFuaTipoAtencion').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      if (value == this.id_tipo_atencion_referencia) {
        if (this.perGeneral()) {
          this.setEnable('nFuaReferenciaIpress_Id');
        }
      } else {
        this.setDisable('nFuaReferenciaIpress_Id', 0);
      }
      this.checkIsOfertaFlexibleOrReferencia();
    });


    //PARA VISUALIZAR IE
    this.setDisable(['sFuaIE', 'sFuaIECodigo', 'sFuaIESeccion']);
    this.setDisable(['nFuaIENivel_Id', 'nFuaTurno'], 0);
    // CORRECCIÓN: Se añade takeUntil
    this.view_IE.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      if (value) {
        if (this.perGeneral()) {
          this.setEnable(['sFuaIE', 'sFuaIECodigo', 'nFuaIENivel_Id', 'sFuaIESeccion', 'nFuaTurno']);
        }
      } else {
        this.setDisable(['sFuaIE', 'sFuaIECodigo', 'sFuaIESeccion']);
        this.setDisable(['nFuaIENivel_Id', 'nFuaTurno'], 0);
      }
    })


    //DATOS ASEGURADO //HABILITAR CUANDO EXISTA SERVICE
    /*this.setDisable(['sPerApellidoPaterno','sPerApellidoMaterno','sPerPrimerNombre','sPerOtrosNombres']);
    this.get('nPerTDI').valueChanges.subscribe((value)=>{
      if(value==this.id_tdi_dni){
        this.setDisable(['sPerApellidoPaterno','sPerApellidoMaterno','sPerPrimerNombre','sPerOtrosNombres']);
      }else{
        this.setEnable(['sPerApellidoPaterno','sPerApellidoMaterno','sPerPrimerNombre','sPerOtrosNombres']);
      }
    })*/
    // CORRECCIÓN: Se añade takeUntil
    this.get('nPerTDI').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      // console.log(this.id_tdi_dni,'this.id_tdi_dni ====>');
      if (value == this.id_tdi_dni) {
        let val = ('' + this.getV('sPerDocumento')).substr(0, 8);
        this.setV('sPerDocumento', val);
      }
    })

    //this.setDisable(['nFuaSaludMaterna','dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);

    //this.setDisable(['dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);

    // this.setDisable('nFuaSaludMaterna',0);
    this.setDisable(['sFuaDNIRN1', 'sFuaDNIRN2', 'sFuaDNIRN3']);
    this.setDisable(['dFuaFechaProbableParto', 'dFuaFechaParto'], null);
    this.setDisable(['dPerFechaFallecimiento']);

    // CORRECCIÓN: Se añade takeUntil
    this.get('nPerSexo').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      if (value == this.id_sexo_femenino) {
        this.setEnable('nFuaSaludMaterna');

        if (this.perGeneral()) {
          // this.setEnable(['nFuaSaludMaterna','dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);
          if (this.id_salud_materna_na != 0) {
            this.setEnable(['nFuaSaludMaterna', 'dFuaFechaProbableParto', 'dFuaFechaParto', 'sFuaDNIRN1', 'sFuaDNIRN2', 'sFuaDNIRN3']);
          }

        }
      } else {
        //this.setDisable(['nFuaSaludMaterna','dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);
        //this.setDisable(['dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);

        this.setDisable('nFuaSaludMaterna', 0);
        this.setDisable(['sFuaDNIRN1', 'sFuaDNIRN2', 'sFuaDNIRN3']);
        this.setDisable(['dFuaFechaProbableParto', 'dFuaFechaParto'], null);
      }

      this.listen_sexo.emit(value);
    })


    /*JLRU : 18-08-202
      ================================================================================
      Permite obtener obtenerEdad en el Init
      ================================================================================
    */
    // CORRECCIÓN: Se añade takeUntil
    this.get('dPerFechaNacimiento').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value: string) => {

      // alert('1. evento valueChanges Init');
      console.log('1. evento valueChanges Init - Calcular Edad [DATOS-GENERALES]:');

      if (!value) {
        // CORRECCIÓN: Limpiar la edad si el valor es nulo/vacío
        this.parentForm.get('edad').setValue(0);
        this.edadCalculated.emit(0);
        return;
      }
      // Formato  válido (dd-mm-yyyy o yyyy-mm-dd)
      if (value.match(/\d{2}-\d{2}-\d{4}|^\d{4}-\d{2}-\d{2}$/)) {

        const validationErrors = this.ValidarfechaNacimiento(this.formatoFecha(value));
        if (validationErrors) {

          const edad = this.calcularEdad(this.formatoFecha(value));
          this.parentForm.get('edad').setValue(edad);
          this.edadCalculated.emit(edad);
        }

      } else {
        return;
      }

    });


    /*=============================================================================*/



    /**/
    // this.get('nFuaSaludMaterna').valueChanges.subscribe((value)=>{
    //     if(value==this.id_salud_materna_na){
    //       this.setDisable(['sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);
    //       this.setDisable(['dFuaFechaProbableParto','dFuaFechaParto'],null);
    //       console.log(value,'valor  nFuaSaludMaterna 0');
    //     }else{
    //       this.setEnable(['nFuaSaludMaterna','dFuaFechaProbableParto','dFuaFechaParto','sFuaDNIRN1','sFuaDNIRN2','sFuaDNIRN3']);
    //       console.log(value,'valor  nFuaSaludMaterna 1,2');
    //     }

    //     this.listen_saludMaterna.emit(value);
    // });

    this.get('nFuaSaludMaterna').valueChanges.pipe(
      distinctUntilChanged(), // Agregar el operador distinctUntilChanged()
      // CORRECCIÓN: Se añade takeUntil
      takeUntil(this.destroy$)
    ).subscribe((value) => {
      if (value == this.id_salud_materna_na) {
        this.setDisable(['sFuaDNIRN1', 'sFuaDNIRN2', 'sFuaDNIRN3']);
        this.setDisable(['dFuaFechaProbableParto', 'dFuaFechaParto'], null);
        console.log(value, 'valor nFuaSaludMaterna 0');
      } else {
        this.setEnable(['nFuaSaludMaterna', 'dFuaFechaProbableParto', 'dFuaFechaParto', 'sFuaDNIRN1', 'sFuaDNIRN2', 'sFuaDNIRN3']);
        console.log(value, 'valor nFuaSaludMaterna 1,2');
      }

      this.listen_saludMaterna.emit(value);
      console.log('[DATOS-GENERALES]: Obtener el valor  Evento Change salud materna ', valorFuaSaludMaterna);
    });


    //DATOS ATENCION
    //this.get('dFUAFechaAtencion').valueChanges.subscribe((value)=>{
    //  this.setV('dFuaHosFechaAlta',value);
    //})
    this.setV('dFUAFechaAtencion', this.dateAdapter.toModel(this.ngbCalendar.getToday())!);
    const d = new Date();
    this.setV('dFuaHoraAtencion', `${d.getHours()}:${('00' + d.getMinutes()).slice(-2)}:${('00' + d.getSeconds()).slice(-2)}`)

    //CONCEPTO PRESTACIONAL
    //this.setDisable(['sFUACENoAutorizacion','nFUACEMonto','sFUACGNoAutorizacion','nFUACGMonto']);
    this.setDisable(['sFUACENoAutorizacion', 'sFUACGNoAutorizacion']);
    this.setDisable(['nFUACEMonto', 'nFUACGMonto'], 0);
    // CORRECCIÓN: Se añade takeUntil
    this.get('nFUAConceptoPrestacional').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      if (value == this.id_tipo_concepto_cobertura_extraordinaria) {
        if (this.perGeneral()) {
          this.setEnable(['sFUACENoAutorizacion', 'nFUACEMonto']);
        }
      } else {
        //this.setDisable(['sFUACENoAutorizacion','nFUACEMonto']);
        this.setDisable('sFUACENoAutorizacion');
        this.setDisable('nFUACEMonto', 0);
      }
      if (value == this.id_tipo_concepto_carta_garantia) {
        if (this.perGeneral()) {
          this.setEnable(['sFUACGNoAutorizacion', 'nFUACGMonto']);
        }
      } else {
        //this.setDisable(['sFUACGNoAutorizacion','nFUACGMonto']);
        this.setDisable('sFUACGNoAutorizacion');
        this.setDisable('nFUACGMonto', 0);

      }
    })

    //DEL DESTINO DEL ASEGURADO
    this.setDisable('nFuaContrarefiereIpress_Id', 0);
    this.setDisable('sFuaCotrarefiereHoja');

    // CORRECCIÓN: Se añade takeUntil
    this.get('nFuaDelDestino').valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {

      if (!this.perGeneral()) return;
      if (this.id_tipo_destino_referido_contrareferido.includes(value)) {
        if (this.perGeneral()) {
          this.setEnable(['nFuaContrarefiereIpress_Id', 'sFuaCotrarefiereHoja']);
        }
      } else {
        this.setDisable('nFuaContrarefiereIpress_Id', 0);
        this.setDisable('sFuaCotrarefiereHoja');
      }

      if (this.id_tipo_destino_fallecido === value) {
        this.setEnable('dPerFechaFallecimiento');
        this.setV('dPerFechaFallecimiento', this.dateAdapter.toModel(this.ngbCalendar.getToday())!);
      } else {
        this.setDisable('dPerFechaFallecimiento');

      }

    })


    if (!this.usersrv.hasPermission(eModulo.GENERAL)) {
      this.dataForm.disable();
    }
  }

  /*JLRU : 18-08-202
   ================================================================================
   Se agrego un evento para obtener la Edad.
   ================================================================================
 */
  // fechaFormateada: string;
  obtenerEdad_Change(event: any) {

    console.log('2. Evento obtenerEdad_Changes - Calcular Edad [DATOS-GENERALES]:');

    const fechaNacimiento_Control = event.target.value; // '1986-06-29'

    if (!fechaNacimiento_Control) {
      // CORRECCIÓN: Limpiar la edad si el valor es nulo/vacío
      this.parentForm.get('edad').setValue(0);
      this.edadCalculated.emit(0);
      return;
    }
    const validationErrors = this.ValidarfechaNacimiento(this.formatoFecha(fechaNacimiento_Control.toString()));
    if (validationErrors) {

      const edad = this.calcularEdad(this.formatoFecha(fechaNacimiento_Control.toString()));

      this.parentForm.get('edad').setValue(edad);
      this.edadCalculated.emit(edad);
      console.log('Edad calculada yyyy-mm-dd [DATOS-GENERALES]:', edad);
    }

  }

  private get(control: string): AbstractControl {
    return this.dataForm.get(control);
  }

  public getV(control: string): any {
    return this.get(control).value;
  }

  private setV(control: string, value: any) {
    this.dataForm.get(control).setValue(value);
  }

  private setVD(control: string, value: any) {
    this.dataForm.get(control).setValue(value);
    this.dataForm.get(control).disable();
  }

  private setVE(control: string, value: any) {
    this.dataForm.get(control).setValue(value);
    this.dataForm.get(control).enable();
  }

  private setDisable(control: string | string[], value: any = '') {
    let controls: string[] = [];
    if (!Array.isArray(control)) {
      controls.push(control);
    } else {
      controls = control;
    }
    controls.forEach((control) => {
      this.get(control).setValue(value);
      this.get(control).disable();
    })
  }

  private setEnable(control: string | string[]) {
    let controls: string[] = [];
    if (!Array.isArray(control)) {
      controls.push(control);
    } else {
      controls = control;
    }
    controls.forEach((control) => {
      this.get(control).enable();
    })
  }

  isFemenino(): boolean {
    return this.getV('nPerSexo') == this.id_sexo_femenino;
  }

  /* JLRU : 16-08-2023*/
  isSaludMaternaNA(): boolean {
    return this.getV('nFuaSaludMaterna') == this.id_salud_materna_na;
  }

  /*JLRU : 18-08-202
  ================================================================================
  Se crearon 2 metodos:
  calcularEdad          : Este metodo es una replica del componente Padre [FUA-NUEVO]
  obtenerEdadParent_Init: Este método se ejecuta cuando se inicia el formulario padre
                        [FUA-NUEVO].
  ================================================================================
  */

  ValidarfechaNacimiento(fechaNacimiento: string) {

    /*
    console.log(fechaNacimiento,'ValidarfechaNacimiento');
    Parsear la fecha de nacimiento en formato 'dd-MM-yyyy'
    */
    const fechaNacimientoDate = parse(fechaNacimiento, 'dd-MM-yyyy', new Date());

    // Validar si la fecha de nacimiento es válida y está dentro del rango: la F.Actual - F.Nac < 110  = false
    if (!isValid(fechaNacimientoDate) || isBefore(fechaNacimientoDate, subYears(new Date(), 110))) {
      return { fechaInvalida: false };
    }

    return true; // Devolver true en caso de ser válido
  }

  formatoFecha(dateStr: string): string {
    const parts = dateStr.split('-');
    if (parts.length !== 3) {
      return 'Invalid Date';
    }

    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    return `${day}-${month}-${year}`;
  }

  private obtenerEdadParent_Init() {

    // CORRECCIÓN: Se elimina la suscripción duplicada. La suscripción en setDefaults()
    // (línea 405) ya maneja los cambios de 'dPerFechaNacimiento'.
    // Esta función ahora solo establece el valor INICIAL al cargar.

    // Si el evento no se dispara, accede al valor actual de dPerFechaNacimiento
    const valorActualFechaNac = this.get('dPerFechaNacimiento').value;

    if (valorActualFechaNac && valorActualFechaNac.match(/\d{2}-\d{2}-\d{4}|^\d{4}-\d{2}-\d{2}$/)) {
        const validationErrors = this.ValidarfechaNacimiento(this.formatoFecha(valorActualFechaNac));
        if (validationErrors) {
          const edad = this.calcularEdad(this.formatoFecha(valorActualFechaNac));
          this.parentForm.get('edad').setValue(edad);
          this.edadCalculated.emit(edad);
        }
    } else if (valorActualFechaNac == "" || valorActualFechaNac == null) {
        this.parentForm.get('edad').setValue(0);
        this.edadCalculated.emit(0);
    }
  }


  calcularEdad(fecha_nacimiento: string): number {
    const fn = parse(fecha_nacimiento, 'dd-MM-yyyy', new Date());
    const hoy = new Date();

    let edad = differenceInCalendarYears(hoy, fn);

    if (isBefore(hoy, fn.setHours(0, 0, 0, 0))) {
      edad--; // Restar un año si no se ha cumplido el cumpleaños aún
    }

    return edad;
  }

  /*=============================================================================*/

  isTCCartaCarantia(): boolean {
    return this.getV('nFUAConceptoPrestacional') == this.id_tipo_concepto_carta_garantia;
  }

  canSearchDocument(): boolean {
    return !this.get('sPerDocumento').disabled && this.getV('nPerTDI') != this.id_tdi_no_tiene_dni && this.get('sPerDocumento').valid;
  }

  checkIsOfertaFlexibleOrReferencia() {
    if (this.getV('nFuaPersonaldeAtencion') == this.id_personal_oferta_flexible
      || this.getV('nFuaTipoAtencion') == this.id_tipo_atencion_referencia) {
      if (this.perGeneral()) {
        this.setEnable('sFuaNroHojaReferencia');
      }
    } else {
      this.setDisable('sFuaNroHojaReferencia');
    }
  }

  verIE(): boolean {
    return this.view_IE.value;
  }

  verRV(): boolean {
    return this.view_RV.value;
  }


  perGeneral(): boolean {
    return this.usersrv.hasPermission(eModulo.GENERAL);
  }

  buscarPersona() {
    this.buscarSIS();
  }

  private buscarSIS() {

    try {
      let req = {
        sNroDocumento: this.getV('sPerDocumento'),
        nTipoDocumento: parseInt(this.getV('nPerTDI'))
      }

      // CORRECCIÓN: Se añade takeUntil
      this.api.query('SIS/ObtenerDatosSIS', req).pipe(takeUntil(this.destroy$)).subscribe((d) => {
        let result = d.headerResponse.resultResponse;
        if (result.Status == eServiceStatus.OK) {
          let oBodyResponse = d.bodyResponse;
          console.log(oBodyResponse,'oBodyResponse');
          if (oBodyResponse.bTieneSIS) {
            Swal.fire({
              icon: 'success',
              title: 'Buscando..!',
              text: 'El documento se encuentra afiliado al SIS',
              showConfirmButton: true,
              // timer: 1500
              //
              showCancelButton: false,
              confirmButtonColor: '#3085d6',
              // cancelButtonColor: '#d33',
              confirmButtonText: 'OK.!'
              // cancelButtonText: 'OK.!'
            })

            let oAseguradoSIS = oBodyResponse.oSisResponse;
            console.log(oAseguradoSIS,'Datos obtenidos de oAseguradoSIS');
            this.setVD('sFUADisaAsegurado', oAseguradoSIS.sSISDisaAsegurado);
            this.setVD('sFuaNumAsegurado', oAseguradoSIS.sSISTipoFormato);
            this.setVD('sFuaNumeroAsegurado', oAseguradoSIS.sSISNroContrato);
            this.setVD('sPerApellidoPaterno', oAseguradoSIS.sSISApellidoPaterno);
            this.setVD('sPerApellidoMaterno', oAseguradoSIS.sSISApellidoMaterno);
            this.setVD('sPerPrimerNombre', oAseguradoSIS.sSISPrimerNombre);
            this.setVD('sPerOtrosNombres', oAseguradoSIS.sSISOtrosNombres);

            if (oAseguradoSIS.sSISSexo != null) {
              const nSexo = Number(oAseguradoSIS.sSISSexo);
              this.get('nPerSexo').setValue(nSexo);
            }


            if (oAseguradoSIS.sSISFechaNacimiento != null) {
              const fechaNacimiento = this.convertirFecha(oAseguradoSIS.sSISFechaNacimiento);
              this.setVD('dPerFechaNacimiento', fechaNacimiento);
            }
            else {
              this.setVE('dPerFechaNacimiento', oAseguradoSIS.sSISFechaNacimiento);
            }

            if (oAseguradoSIS.sSISFechaAfiliacion != null) {
              const fechaAfiliacion = this.convertirFecha(oAseguradoSIS.sSISFechaAfiliacion);
              this.setVD('dPerFechaAfiliacion', fechaAfiliacion);
              console.log('dPerFechaAfiliacion', fechaAfiliacion)
            }

            this.dataForm.get('sFUADisaAsegurado').setValue(oAseguradoSIS.sSISDisaAsegurado);
            this.dataForm.get('sFuaTipoFormato').setValue(oAseguradoSIS.sSISTipoFormato);
            this.dataForm.get('sFuaNroContrato').setValue(oAseguradoSIS.sSISNroContrato);
            this.dataForm.get('sFuaCorrelativo').setValue(oAseguradoSIS.sSISCorrelativo);
            this.dataForm.get('sFuaTable').setValue(oAseguradoSIS.sSISTable);
            this.dataForm.get('sFuaIdNumReg').setValue(oAseguradoSIS.sSISIdNumReg);
            this.dataForm.get('sFuaIdUbigeo').setValue(oAseguradoSIS.sSISIdUbigeo);
            this.dataForm.get('sFuaCodAseguradora').setValue("180"); //Codigo de la region La Libertad
            this.dataForm.get('sFuaNumAsegurado').setValue(oAseguradoSIS.sSISTipoFormato);
            this.dataForm.get('sFuaNumeroAsegurado').setValue(oAseguradoSIS.sSISNumeroAsegurado);

            console.log("Aqui empieza a mostrar los datos almacenados en las variables")
            console.log('sFUADisaAsegurado', this.dataForm.get('sFUADisaAsegurado').value);
            console.log('sFuaTipoFormato', this.dataForm.get('sFuaTipoFormato').value);
            console.log('sFuaNroContrato', this.dataForm.get('sFuaNroContrato').value);
            console.log('sFuaCorrelativo', this.dataForm.get('sFuaCorrelativo').value);
            console.log('sFuaTable', this.dataForm.get('sFuaTable').value);
            console.log('sFuaIdNumReg', this.dataForm.get('sFuaIdNumReg').value);
            console.log('sFuaIdUbigeo', this.dataForm.get('sFuaIdUbigeo').value);
            console.log('sFuaCodAseguradora', this.dataForm.get('sFuaCodAseguradora').value);
            console.log('sFuaNumAsegurado', this.dataForm.get('sFuaNumAsegurado').value);
            console.log('sFuaNumeroAsegurado', this.dataForm.get('sFuaNumeroAsegurado').value);


            this.setVE('sFuaHistoriaClinica', oAseguradoSIS.sSISNroContrato);

            console.log('Datos Asegurado: ', oAseguradoSIS);
          }
          else {
            this.setVE('sFUADisaAsegurado', '');
            this.setVE('sFuaTipoFormato', '');
            this.setVE('sFuaNroContrato', '');
            this.setVE('sPerApellidoPaterno', '');
            this.setVE('sPerApellidoMaterno', '');
            this.setVE('sPerPrimerNombre', '');
            this.setVE('sPerOtrosNombres', '');
            this.setVE('sFuaCodAseguradora', '');
            this.setVE('sFuaNumAsegurado', '');
            this.setVE('sFuaNumeroAsegurado', '');
            //
            Swal.fire({
              title: 'Buscando..!',
              text: 'El documento no se encuentra afiliado al SIS',
              // icon: 'warning',
              icon: 'info',
              showConfirmButton: true,
              // showCancelButton: true,
              confirmButtonColor: '#3085d6',
              // cancelButtonColor: '#d33',

              confirmButtonText: 'OK.!'
              // cancelButtonText: 'OK.!'
            }).then((result) => {
              /* Read more about isConfirmed, isDenied below */
              if (result.isConfirmed) {
                this.buscarDoc();
              }
            })
          }
        } else {
          this.setVE('sFUADisaAsegurado', '');
          this.setVE('sFuaTipoFormato', '');
          this.setVE('sFuaNroContrato', '');
          this.setVE('sPerApellidoPaterno', '');
          this.setVE('sPerApellidoMaterno', '');
          this.setVE('sPerPrimerNombre', '');
          this.setVE('sPerOtrosNombres', '');
          this.setVE('sFuaCodAseguradora', '');
          this.setVE('sFuaNumAsegurado', '');
          this.setVE('sFuaNumeroAsegurado', '');

          Swal.fire({
            title: 'Error..!',
            text: result.Description,
            icon: 'error',
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonColor: '#d33',
            cancelButtonText: 'OK.!'
          })
        }
      },
        (e) => {
          // CORRECCIÓN: Manejar el error de la suscripción
          console.error('Error en la consulta a SIS/ObtenerDatosSIS', e);
          this.toastr.error('No se pudo conectar al servicio del SIS.', 'Error de Red');
        })
    } catch (error) {
      console.error('error buscarSIS', error);
    }
  }

  private buscarSIS_Inicial() {

    try {

      this.api.setLoader('buscar');
      this.setVE('sFUADisaAsegurado', '');
      this.setVE('sFuaTipoFormato', '');
      this.setVE('sFuaNroContrato', '');
      this.setVE('sPerApellidoPaterno', '');
      this.setVE('sPerApellidoMaterno', '');
      this.setVE('sPerPrimerNombre', '');
      this.setVE('sPerOtrosNombres', '');
      this.setVE('sFuaCodAseguradora', '');
      this.setVE('sFuaNumAsegurado', '');
      this.setVE('sFuaNumeroAsegurado', '');
      this.buscarDoc();

    } catch (e) {
      console.error('hola', e);
    }

  }

  private openSISInfo(show_data: string) {
    const modal = this.modal.open(SisInfoComponent, { size: 'lg' });

    modal.componentInstance.data = show_data;

    modal.result
      .then((d) => {

      })
      .catch((d) => {

      })
  }

  buscarDoc() {
    let req = {
      "nPerTDI": parseInt(this.getV('nPerTDI')),
      "sPerDocumento": this.getV('sPerDocumento')
    }

    this.api.setLoader('buscar');
    // CORRECCIÓN: Se añade takeUntil
    this.api.query('Persona/Buscar', req).pipe(takeUntil(this.destroy$)).subscribe((d) => {
      this.api.remLoader('buscar');
      if (d.headerResponse.resultResponse.Status == 'OK' && d.bodyResponse != null) {
        let data = d.bodyResponse;
        this.toastr.success('Informacion de persona registrada encontrada');

        this.setVD('sPerApellidoPaterno', data.sPerApellidoPaterno);
        this.setVD('sPerApellidoMaterno', data.sPerApellidoMaterno);
        this.setVD('sPerPrimerNombre', data.sPerPrimerNombre);
        this.setVD('sPerOtrosNombres', data.sPerOtrosNombres);
        this.setVD('dPerFechaNacimiento', data.dPerFechaNacimiento);
        this.setVD('nPerSexo', data.nPerSexo);

        let fechaFallecimiento = data.dPerFechaFallecimiento
        if (fechaFallecimiento == '') fechaFallecimiento = null;
        this.setV('dPerFechaFallecimiento', fechaFallecimiento);
        if ((data.dPerFechaFallecimiento + '').length > 0) {
          this.get('dPerFechaFallecimiento').disable()
        }
      } else {
        this.toastr.warning('No existen datos registrados de la persona');
        if (!this.foundSIS) {

          this.setVE('sPerApellidoPaterno', '');
          this.setVE('sPerApellidoMaterno', '');
          this.setVE('sPerPrimerNombre', '');
          this.setVE('sPerOtrosNombres', '');
        }
        this.get('nPerSexo').enable()

        this.setVE('dPerFechaNacimiento', null);
        this.setVE('dPerFechaFallecimiento', null);
      }
    },
      (e) => {
        this.api.remLoader('buscar');
        // CORRECCIÓN: Manejar el error de la suscripción
        console.error('Error en la consulta a Persona/Buscar', e);
        this.toastr.error('No se pudo conectar al servicio de Persona.', 'Error de Red');
      })
  }

  ObtenerNroMaximo(psFuaNro1: String) {

    let req = {
      "Cadenabusqueda": psFuaNro1,
    };
    // console.log(req,'en el metodo');
    // CORRECCIÓN: Se añade takeUntil
    this.api.query('FUA/ObtenerFuaMaximoNro', req).pipe(takeUntil(this.destroy$)).subscribe((d) => {

      let result = d.headerResponse.resultResponse;
      // console.log(result,'result suerte');

      if (result.Status == 'OK') {
        let oFua: any = d.bodyResponse;

        // console.log(oFua);
        this.setV('sFuaNro1', oFua.sFuaNro1);
        this.setV('sFuaNro2', oFua.sFuaNro2);
        // this.setV('sFuaNro3',oFua.sFuaNro3);

        if (oFua.length == 0) {
        }
      } else {
      // CORRECCIÓN: Informar al usuario si falla
      this.toastr.warning('No se pudo obtener el correlativo FUA.');
      }
    },
      (e) => {
        // CORRECCIÓN: Manejar el error de la suscripción
        console.error('Error en la consulta a FUA/ObtenerFuaMaximoNro', e);
        this.toastr.error('No se pudo conectar al servicio de FUA.', 'Error de Red');
      })
  }

  onBlurFormatAdicionales() {
    const control = this.get('sFuaCodPrestacionalAdicionales');
    const value = control.value;

    console.log('Valor al salir (antes):', value);

    const formatted = this.formatoConComas(value);

    console.log('Valor al salir (después):', formatted);

    if (formatted !== value) {
      control.setValue(formatted, { emitEvent: false });
      this.cdRef.detectChanges();
    }
  }



  private formatoConComas(value: string): string {
    if (!value) return '';
    const soloNumeros = value.replace(/,/g, '').replace(/\D/g, ''); // quita comas y letras
    return soloNumeros.replace(/\B(?=(\d{3})+(?!\d))/g, ', ');
  }

  private convertirFecha(fecha: string | number): string {
    const strFecha = fecha.toString();
    if (strFecha.length !== 8) return 'Fecha inválida';
    const anio = strFecha.substring(0, 4);
    const mes = strFecha.substring(4, 6);
    const dia = strFecha.substring(6, 8);
    return `${anio}-${mes}-${dia}`;
  }

    buscarNumeroAutorizacion() {
        const req = {
            "NumeroDocumento": this.getV('sPerDocumento'),
            "IdFUA": this.getV('Fua_Id')
        };

        console.log('req-------->', req.NumeroDocumento);

        this.api.setLoader('filtro');
        this.api.query('Fua/ObtenerNumeroAutorizacion', req).subscribe(
            async (d: any) => {
            this.api.remLoader('filtro');

            const result = d?.headerResponse?.resultResponse;
            console.log('result-------->', result);
            if (result?.Status !== 'OK') {
                this.toastr.warning(result?.Message ?? 'Error en consulta');
                return;
            }

            const bodyResponse = d?.bodyResponse;
            console.log('bodyResponse raw ->', bodyResponse);
            console.log('bodyResponse keys ->', bodyResponse ? Object.keys(bodyResponse) : null);

            const numero =
                (bodyResponse && bodyResponse.NumeroAutorizacion !== undefined) ? bodyResponse.NumeroAutorizacion :
                (bodyResponse?.content && bodyResponse.content.length > 0 && bodyResponse.content[0].NumeroAutorizacion !== undefined) ? bodyResponse.content[0].NumeroAutorizacion :
                '';

            if (!numero) {
                console.log('Número vacío — llamando al controlador Susalud como fallback');
                try {
                const SUSALUD_PAYLOAD = {
                    Fields: {
                    NumeroDocumento: this.getV('sPerDocumento'),
                    TiDocumento: '1',                        
                    NoTransaccion: '270_CON_ASE',            
                    IdRemitente: '980001C',                  
                    IdReceptor: '3009'                       
                    },
                    IdFua: this.getV('Fua_Id'),
                    "NumeroDocumento": this.getV('sPerDocumento')
                };

                this.api.setLoader('filtro');
                const susResp: any = await this.api.query('Susalud/numautorizacion', SUSALUD_PAYLOAD);
                this.api.remLoader('filtro');

                const susResult = susResp?.headerResponse?.resultResponse;
                if (susResult?.Status !== 'OK') {
                    this.toastr.warning(susResult?.Description ?? 'Error en consulta SUSALUD');
                    return;
                }

                const susBody = susResp?.bodyResponse;
                console.log('SUSALUD body ->', susBody);

                const numeroSusalud =
                    (susBody && susBody.NumeroAutorizacion !== undefined) ? susBody.NumeroAutorizacion :
                    (susBody?.content && susBody.content.length > 0 && susBody.content[0].NumeroAutorizacion !== undefined) ? susBody.content[0].NumeroAutorizacion :
                    '';

                const control = this.dataForm.get('NumeroAutorizacion');
                control.setValue(numeroSusalud || '', { emitEvent: false });
                
                } catch (e) {
                this.api.remLoader('filtro');
                this.toastr.warning('Ocurrió un error al consultar a SUSALUD');
                console.error('Error al llamar al controlador Susalud:', e);
                }

                return;
            }

            const control = this.dataForm.get('NumeroAutorizacion');
            control.setValue(numero, { emitEvent: false });

            
            },
            (e) => {
            this.api.remLoader('filtro');
            this.toastr.warning('Ocurrió un error al realizar la consulta');
            console.error(e);
            }
        );
        }

 
}
