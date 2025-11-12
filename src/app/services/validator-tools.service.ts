import { Injectable } from '@angular/core';
import { AbstractControl, UntypedFormControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class ValidatorToolsService {

  constructor() { }

  subsForceNumeric(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val: any = (''+value).replace(/[^\d]/g,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceNumericWithPoint(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val: any = (''+value).replace(/[^\d\.]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceInt(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val: any = parseInt(''+value);
        if(isNaN(val)/* || val===0*/) val = null;
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceFloat(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        /*let val: any = (''+value).replace(/[^\d\.]/,'');
        if(val=='' && forceType){
          val = null;
        }else{
          if(forceType){
            val = parseFloat(val);
          }
        }*/
        let val: any = (''+value).replace(/[^\d\.\,]/,'');
        val = val.replace(/\,+/,'.');
        val = val.replace(/\.\.+/,'.');
        val = val.replace(/(\.\d{0,2})\d*/,'$1');

        let puntoAlFinal = new RegExp(/\.$/);
        let dosPuntos = new RegExp(/\.\d*\./);
        if(dosPuntos.test(val) || !puntoAlFinal.test(val)){
          val = parseFloat(''+val);
          if(isNaN(val)) val = null;
        }
        control.setValue(val,{emitEvent: false});
      });
    })
  }

  
  





  subsForceAlfabetic(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = (''+value).replace(/[^a-zA-Z]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceAlfabeticWithSpaces(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = this.removeSpaces(value);
        val = (''+value).replace(/[^a-zA-Z\\ ]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceAlfanumeric(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = (''+value).replace(/[^a-zA-Z0-9]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceAlfanumericWithPoint(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = (''+value).replace(/[^a-zA-Z0-9\.]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceAlfanumericWithSlash(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = (''+value).replace(/[^a-zA-Z0-9\/]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }

//31-08-2023

subsForcePA(control: AbstractControl|AbstractControl[]){

  let controls: AbstractControl[] = [];

  if (!Array.isArray(control)) {
    controls.push(control);
  } else {
    controls = control;
  }

  controls.forEach((control) => {
    control.valueChanges.subscribe((value) => {
   // let val = ('' + value).replace(/[^\d /]|(?<=\/)\/|(?<=\d) (?=\d)|(?<=^\d\d\d\/\d\d) /g, '');
      let val = ('' + value).replace(/[^\d/]|(?<=\/)(?=\d\d\d(\/\d\d|$))/g, '');
      control.setValue(val, { emitEvent: false });
    });
  });

}


  subsForceAlfanumericWithSpaces(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = this.removeSpaces(value);
        val = (''+val).replace(/[^a-zA-Z0-9\\ ]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceText(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        //let val = this.removeSpaces(value);
        let val = value;
        val = (''+val).replace(/[^a-zA-Z0-9\\ \\.\\,]/,'');
        control.setValue(val,{emitEvent: false});
      });
    })
  }
  subsForceUpper(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        let val = (''+value).toUpperCase();
        control.setValue(val,{emitEvent: false});
      });
    })
  }
   subsForceUpperCtrl(control: UntypedFormControl | UntypedFormControl[]) {
    let controls: UntypedFormControl[] = [];
  
    if (!Array.isArray(control)) {
      controls.push(control as UntypedFormControl);
    } else {
      controls = control as UntypedFormControl[];
    }
  
    controls.forEach((control) => {
      control.valueChanges.subscribe((value) => {
        let val = ('' + value).toUpperCase();
        control.setValue(val, { emitEvent: false });
      });
    });
  }



  private removeSpaces(value: string){
    value = value.replace(/^\s+/,'');
    value = value.replace(/\s\s+/,' ');
    return value;
  }
  /*subsForceDate(control: AbstractControl|AbstractControl[]){
    let controls: AbstractControl[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      control.valueChanges.subscribe((value)=>{
        console.log(value);
        let val = value;
        val = (''+val).replace(/[^0-9]/,'');
        //val = {year: 2020, month: 12, day: 29};
        control.setValue(val,{emitEvent: false});
      });
    })
  }*/


  numeric(control: UntypedFormControl): ValidationErrors | null {
    return /^[\\d\\.]*$/.test(control.value) ? null : {'numeric': 'Solo numeros y punto.'};
  }
  integer(control: UntypedFormControl): ValidationErrors | null {
    return /^\\d*$/.test(control.value) ? null : {'integer': 'Solo numeros.'};
  }
  float(control: UntypedFormControl): ValidationErrors | null {
    return /^[\\d\\.]*$/.test(control.value) ? null : {'float': 'Solo numeros y punto.'};
  }

  
  alfanumeric(control: UntypedFormControl): ValidationErrors | null {
    return /^[a-zA-Z0-9]*$/.test(control.value) ? null : {'alfanumeric': 'Solo alfanumerico'};
  }
  alfanumericWithSpaces(control: UntypedFormControl): ValidationErrors | null {
    return /^[a-zA-Z0-9\\ ]*$/.test(control.value) ? null : {'alfanumericWithSpaces': 'Solo alfanumerico y espacios.'};
  }

  dateFormat(control: UntypedFormControl): ValidationErrors | null {
    if(control.value=='' || control.value==null) return null;
    let d = new Date();
    //return /^\d{4}\-\d{2}\-\d{2}$/.test(control.value) ? null : {'dateFormat': `Formato invalido. (Ejm: ${d.getFullYear()}-${('0'+(d.getMonth()+1)).slice(-2)}-${('0'+d.getUTCDay()).slice(-2)})`};
    return /^(19|20)\d\d\-(0[1-9]|1[012])\-(0[1-9]|[12][0-9]|3[01])$/.test(control.value) ? null : {'dateFormat': `Formato invalido. (Ejm: ${d.getFullYear()}-${('0'+(d.getMonth()+1)).slice(-2)}-${('0'+d.getUTCDay()).slice(-2)})`};
    // return /^(19|20)\d\d\-(0[1-9]|1[012])\-(0[1-9]|[12][0-9]|3[01])$/.test(control.value) ? null : {'dateFormat': `Formato invalido. (Ejm: ${('0'+(d.getMonth()+1)).slice(-2)}-${('0'+d.getUTCDay()).slice(-2)}-${d.getFullYear()} )`};
  }

  /*private withParam_alfanumericWithSpaces(param: string): ValidatorFn{
    return (control: AbstractControl): { [key: string]: any } | null => {
      return /^[a-zA-Z0-9\\ ]*$/.test(control.value) ? null : {'alfanumericWithSpaces': true};
    }
  }
  private genericValidator(name: string, pattern: RegExp): ValidatorFn | null{
    return (c: AbstractControl): {[key: string]: boolean} | null => {
      if(c.value!==undefined && !pattern.test(c.value) ){
        return { [name]: true};
      }
      return null;
    }
  }
  private genericValidatorFn(name: string, pattern: RegExp): ValidatorFn | null{
    return (c: AbstractControl): {[key: string]: boolean} | null => {
      if(c.value!==undefined && !pattern.test(c.value) ){
        return {[name]: true};
      }
      return null;
    }
  }

  private checkValidate(value: any, name: string, pattern: RegExp): ValidationErrors | null{
    if(value!==undefined && !pattern.test(value) ){
      return {[name]: true};
    }
    return null;
  }*/
}
