import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';

import { Subscription } from 'rxjs';
import { MessageAlertService } from '../../../services/message-alert.service';

import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs/operators';
import { fromEvent } from 'rxjs';

@Component({
  selector: 'app-actividades-preventivas',
  templateUrl: './actividades-preventivas.component.html',
  styleUrls: ['./actividades-preventivas.component.css']
})
export class ActividadesPreventivasComponent implements OnInit {

  readonly edad_active_pab: number = 5;
  readonly edad_active_presion_arterial: number = 12;
  readonly sexo_masculino = 1;


  habilitarSombraColor: boolean = false;          /*JLRU : Nueva variable para controlar el color del fondo de algunas propiedades*/
  mensajeMostradoPA: boolean = false;          /* JLRU : 01-09-2023*/

  @Input() edad: UntypedFormControl;
  @Input() sexo: UntypedFormControl;
  @Input() nroSaludMaterna: UntypedFormControl;

  dataForm: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    private usersrv: UserService,
    private vt: ValidatorToolsService,
    private messageAlert: MessageAlertService
  ) {


  }

  //  opciones = [
  //   { id: 3, label: 'NA' },
  //   { id: 1, label: 'Si' },
  //   { id: 2, label: 'No' },
  // ];

  get f() { return this.dataForm.controls; }

  ngOnInit(): void {

    // console.log(this.sexo.value,'valor obtenido del padre SEXO');
    // console.log(this.nroSaludMaterna,'valor obtenido del padre nroSaludMaterna');
    // console.log('[ACTIVIDADES-PREVENTIVAS] Edad recibida de Fua-Nuevo:', this.edad.value);

    /*===================================================================================
    JLRU : 16-08-2023
    Cuando el valor del sexo=0 significa que es un nuevo registro
    los valores por defecto son
    Sexo         : Masculino
    Salud Materna: NA
    ===================================================================================*/

    // if(this.sexo.value==0){
    //   this.sexo.value==1;
    //   this.nroSaludMaterna==0;
    // }
    /*=================================================================================*/

    this.dataForm = this.fb.group({

      //control
      nFuaUsuario_Id: [this.usersrv.getUserId()],
      //FUA
      Fua_Id: [null, Validators.required],


      nFuaPeso: [0, Validators.required],
      nFuaTalla: [0, Validators.required],

      sFuaPASistolica: ['', [Validators.pattern(/^\d+$/)]],
      sFuaPADiastolica: ['', [Validators.pattern(/^\d+$/)]],
      sFuaPA: [''],
      //GESTANTE
      sFuaCPN: [''],
      sFuaEdadGestante: [''],
      sFuaAlturaUterina: [''],
      nFuaPartoVertical: [false],
      sFuaControlPuerp: [''],
      //RECIEN NACIDO
      sFuaEdadGestRN: [''],
      sFuaAPGAR1: [''],
      sFuaAPGAR5: [''],
      // nFuaCorteTardioCordon: [false],
      nFuaCorteTardioCordon: [0],
      //TODOS
      sFuaCRED: [''],
      // nFuaRNPrematuro: [false],
      nFuaRNPrematuro: [0],
      // nFuaBajoPesoalNacer: [false],
      nFuaBajoPesoalNacer: [0],
      // nFuaEnfCongenitaalNacer: [false],
      nFuaEnfCongenitaalNacer: [0],
      nFuaNoFamiliaresenCasa: [0],
      nFuaPAB: [0],
      // nFuaTAP_EEDP_TEPSI: [false],
      nFuaTAP_EEDP_TEPSI: [0],
      nFuaConsejeriaNutricional: [false],
      nFuaConsejeriaIntegral: [false],
      nFuaIMC: [0],
      //JOVEN Y ADULTO
      nFuaEvaluacionIntegral: [0],
      //ADULTO MAYOR
      nFuaVacam: [0],
      nFuaTamizajeSaludMental: [0],
      //TAMIZAJE DE PATOLOGIAS CRONICAS
      nFuaHemoglobinaGlicosilada: [0],
      nFuaDosajeAlbuminaOrina: [0],
      nFuaDepuracionCreatinina: [0],
    });

    this.dataForm.get('sFuaPA').valueChanges.subscribe(valor => {
      if (typeof valor === 'string' && valor.includes('/')) {
        const [sistolica, diastolica] = valor.split('/');

        this.dataForm.get('sFuaPASistolica').setValue(sistolica.trim());
        this.dataForm.get('sFuaPADiastolica').setValue(diastolica.trim());
      }
    });

    this.setDefaults();
  }

  ngOnChanges(changes: SimpleChanges) {

    if (changes.edad) {
      this.edad.setValue(changes.edad.currentValue.value);
      // console.log('[ACTIVIDADES-PREVENTIVAS] Edad recibida de Fua-Nuevo:', changes.edad.currentValue.value);
      console.log('[ACTIVIDADES-PREVENTIVAS] Edad recibida de Fua-Nuevo:', this.edad.value);
    }


    if (changes.sexo) {
      this.edad.setValue(changes.sexo.currentValue.value);
      // console.log('[ACTIVIDADES-PREVENTIVAS] Edad recibida de Fua-Nuevo:', changes.edad.currentValue.value);
      console.log('[ACTIVIDADES-PREVENTIVAS] Sexo recibida de Fua-Nuevo:', this.sexo.value);
    }
    if (changes.nroSaludMaterna) {
      this.nroSaludMaterna.setValue(changes.nroSaludMaterna.currentValue.value);
      // console.log('[ACTIVIDADES-PREVENTIVAS] Edad recibida de Fua-Nuevo:', changes.edad.currentValue.value);
      console.log('[ACTIVIDADES-PREVENTIVAS] nroSaludMaterna recibida de Fua-Nuevo:', this.nroSaludMaterna.value);
    }
  }


  setDefaults() {

    //FORZANDO TIPO DE DATO
    this.vt.subsForceAlfanumericWithSpaces([
      this.get('sFuaCPN'),
      this.get('sFuaEdadGestante'),
      this.get('sFuaAlturaUterina'),
      this.get('sFuaControlPuerp'),
      this.get('sFuaEdadGestRN'),
      this.get('sFuaAPGAR1'),
      this.get('sFuaAPGAR5'),
      this.get('sFuaCRED'),
    ]);
    this.vt.subsForceInt([
      this.get('sFuaPASistolica'),
      this.get('sFuaPADiastolica'),
      this.get('nFuaNoFamiliaresenCasa')
    ]);
    this.vt.subsForceFloat([
      this.get('nFuaPeso'),
      this.get('nFuaTalla'),
      this.get('nFuaPAB')

    ]);

    this.vt.subsForcePA([
      this.get('sFuaPA')
    ]);
    console.log('ACA LLEGA SFUAPA 01', this.get('sFuaPA').value);
    //===============================================

    this.setDisable('sFuaPA');
    this.setDisable(['nFuaIMC', 'nFuaPAB'], 0);
    this.get('nFuaPeso').valueChanges.subscribe((value: string) => {
      this.calcularIMC();
    })
    this.get('nFuaTalla').valueChanges.subscribe((value: string) => {
      this.calcularIMC();
    })

    this.setDisable([
      "sFuaCPN",
      "sFuaEdadGestante",
      "sFuaAlturaUterina",
      "sFuaControlPuerp"
    ]);
    this.setDisable("nFuaPartoVertical", false)

    this.edad.valueChanges.subscribe((value) => {

      console.log('[ACTIVIDADES PREVENTIVAS], Evento Changes obteniendo Edad de => Fua-Nuevo', value)
      this.checkActivePab(value);
      this.checkActivePA(value);
    })



    this.sexo.valueChanges.subscribe((value) => {

      console.log('[ACTIVIDADES PREVENTIVAS], Evento Changes obteniendo sexo de => Fua-Nuevo', value);
      if (this.sexo_masculino == value) {
        // console.log('masculino 1, verificando sexo masculino',value);
        //  this.habilitarSombraColor=false;
        this.setDisable([
          "sFuaCPN",
          "sFuaEdadGestante",
          "sFuaAlturaUterina",
          "sFuaControlPuerp"
        ]);
        this.setDisable("nFuaPartoVertical", false)
      } else {
        // console.log('masculino 2, verificando sexo femenino',value);
        // this.habilitarSombraColor=false;

        this.setEnable([
          "sFuaCPN",
          "sFuaEdadGestante",
          "sFuaAlturaUterina",
          "sFuaControlPuerp",
          "nFuaPartoVertical"
        ])
      }
    })

    this.nroSaludMaterna.valueChanges.subscribe((value) => {
      console.log('[ACTIVIDADES PREVENTIVAS], Evento Changes obteniendo saludMaterna de => Fua-Nuevo', value)
    });


    if (!this.usersrv.hasPermission(eModulo.TRIAJE)) {
      this.dataForm.disable();
    }
  }

  private forceNumber(value: string): number {
    let val = ('' + value).replace(/[^\d]/, '');
    return val == '' ? null : parseFloat(val);
  }

  private get(control: string): AbstractControl {
    return this.dataForm.get(control);
  }

  private getV(control: string): any {
    return this.get(control).value;
  }

  private setV(control: string, value: any) {
    this.dataForm.get(control).setValue(value);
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

  private checkActivePab(edad: number) {
    if (!this.perTriaje()) return;
    /*Edad>= 5*/
    if (edad >= this.edad_active_pab) {
      this.setEnable('nFuaPAB');
    } else {
      this.setDisable('nFuaPAB', 0);
    }
  }

  private checkActivePA(edad: number) {
    if (!this.perTriaje()) return;
    /*Edad>= 12*/
    if (edad >= this.edad_active_presion_arterial) {
      this.setEnable('sFuaPASistolica');
      this.setEnable('sFuaPADiastolica');
      /*this.setEnable('sFuaPA');*/
    } else {
      /*this.setDisable('sFuaPA')*/
      this.setDisable('sFuaPASistolica');
      this.setDisable('sFuaPADiastolica');
    }
  }

  /*===================================================================================
   JLRU : 31-08-2023 - Permite

   onInputChange   : Metodo se ejecuta al precionar una tecla en el input PA
   validateFormatPA: Valida la estructura del input ###/##
   ===================================================================================*/


  validateFormatPA(control) {
    /*
    */
    const value = control.value;
    const value2 = control.value;
    if (!value || !/^\d{3}\/\d{2,3}$/.test(value)) {
      // if (!/^\d{0,3}(\/\d{0,2})?$/.test(value)) {
      return { invalidFormat: true };
    }
    return null;
  }

  onInputChange(event: Event) {

    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value.replace(/\D/g, ''); // Remove non-numeric characters
    const formattedValue = this.formatPA(inputValue);
    inputElement.value = formattedValue;
    this.dataForm.get('sFuaPA').setValue(formattedValue);

  }

  onInputChange555(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    let inputValue = inputElement.value.replace(/\D/g, ''); // Remove non-numeric characters

    // Validar el formato en tiempo real
    if (inputValue.length === 3) {
      inputValue += '/';
    }

    // Limitar la longitud máxima del valor
    if (inputValue.length > 6) {
      inputValue = inputValue.slice(0, 6);
    }

    inputElement.value = inputValue;
    this.dataForm.get('sFuaPA').setValue(inputValue);
  }


  formatPA(inputValue: string): string {
    if (inputValue.length > 3) {
      return inputValue.slice(0, 3) + '/' + inputValue.slice(3, 6);
    } else {
      return inputValue;
    }
  }

  onKeyDown(event: KeyboardEvent) {

    const inputElement = event.target as HTMLInputElement;
    const inputValue = inputElement.value.replace(/\D/g, ''); // Remove non-numeric characters
    if (inputValue.length >= 7) {
      event.preventDefault(); // Prevent changing the input if it's already in the correct format
    }

  }

  onFocusOut(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const value = inputElement.value;

    // Verificar si el valor no cumple con el formato "000/000"
    if (!/^\d{2,3}\/\d{2,3}$/.test(value) && !this.mensajeMostradoPA) {
      this.messageAlert.alert_info('info', 'Validación..!', 'El formato del la Presión Arterial debe ser "###/###"');

      inputElement.value = '';
      inputElement.focus();
      this.mensajeMostradoPA = true;
    } else {
      this.mensajeMostradoPA = false;
    }
  }

  /*=================================================================================*/

  calcularIMC() {
    if (this.get('nFuaPeso').value == 0 || this.get('nFuaTalla').value == 0) {
      return;
    }
    let imc: number = 0;
    if (this.get('nFuaPeso').valid && this.get('nFuaTalla').valid) {
      //imc = parseFloat(''+this.getV('nFuaPeso')/(Math.pow((this.getV('nFuaTalla')/100),2))).toFixed(2);
      imc = parseFloat(parseFloat('' + this.getV('nFuaPeso') / (Math.pow((this.getV('nFuaTalla') / 100), 2))).toFixed(2));
    }
    this.setV('nFuaIMC', imc);
  }

  perTriaje(): boolean {
    return this.usersrv.hasPermission(eModulo.TRIAJE);
  }
}
