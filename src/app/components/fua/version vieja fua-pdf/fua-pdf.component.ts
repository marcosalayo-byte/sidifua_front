import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import * as html2pdf from 'html2pdf.js';
import { Dx } from './../../../models/dx';
import { General } from './../../../models/general';
import { Triaje } from './../../../models/triaje';
import { eServiceStatus } from './../../../models/api-response';
import { ApiService } from './../../../services/api.service';
import { Vacunas } from './../../../models/vacunas';
import { ToastService } from './../../../services/toast.service';
import { Observacion } from './../../../models/observacion';

@Component({
  selector: 'app-fua-pdf',
  templateUrl: './fua-pdf.component.html',
  styleUrls: ['./fua-pdf.component.css']
})
export class FuaPDFComponent implements OnInit {

  fua_id: number = 0;
  fGeneral: General|any = {};
  fTriaje: Triaje|any = {};
  fVacunas: Vacunas|any = {};
  fDx: Dx[]|any[] = [{}];
  fObs: Observacion[]|any[] = [{}];
  fDI: any = {};

  private turnos: string[] = ['','M','T','N'];

  constructor(
    private api: ApiService,
    private activatedRouter: ActivatedRoute,
    private toastr: ToastService
  ) {
    this.fua_id = +this.activatedRouter.snapshot.paramMap.get('fua_id');
  }

  ngOnInit(): void {
    if(this.fua_id>0){
      this.loadFUA();
    }
  }

  loadFUA(){
    let req = {
      id: this.fua_id
    }	
    this.api.query('FUA/ConsultarxId', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      console.log(d,'valor d ===========================================================>');
      if(result.Status==eServiceStatus.OK){
        this.fGeneral = d.bodyResponse.Fua1;
        this.fTriaje = d.bodyResponse.Fua2;

        console.log(this.fTriaje,'valor this.fTriaje ============================================================>');

        this.fVacunas = d.bodyResponse.Fua22;
        this.fDx = d.bodyResponse.Fua3;
        this.fObs = d.bodyResponse.Observacion;
        this.fDI = d.bodyResponse.DatosIpress;
      }
    },(e)=>{
      this.toastr.error(e.message)
    })
  }

  gG(name: string): any{
    let val: any = this.fGeneral[name];
    if(typeof val == 'number' && val===0) return '';
    return val;
  }

  gT(name: string): any{
    let val: any = this.fTriaje[name];
    if(typeof val == 'number' && val===0) return '';
    return val;
  }
  gTnro(name: string): any{
    let val: any = this.fTriaje[name];
    if(typeof val == 'number' && val===0) return val;
    return val;
  }

  gV(name: string): any{
    return this.fVacunas[name];
  }
  gD(): any[]{
    return this.fDx;
  }
  gO(): Observacion[]{
    return this.fObs;
  }
  gDI(name: string): any{
    return this.fDI[name];
  }

  gDx(): Dx[]{
    return this.fDx;
  }
  gDxData(index: number, key: string): any{
    return this.fDx[index][key];
  }

  getFullVac(name: string){
    let vac = this.gV(name);
    let vacR = this.getVacR(this.gV(`n${name.substr(1)}R`));
    return `${vac} ${vacR}`.trim();
  }
  private getVacR(val: number): string{
    if(val==1) return '(R)';
    return '';
  }
  
  getIE(): string{
    let ie: string = this.gG('sFuaIE')||'';
    return ((this.gG('sFuaIE')||'') as string).toUpperCase().trim();
  }
  getSeccion(): string{
    return ((this.gG('sFuaIESeccion')||'') as string).toUpperCase().trim();
  }
  getTurno(): string{
    return this.turnos[this.gG('nFuaTurno')];
  }
  isGrado(grado: string): boolean{
    let g: number = this.gG('nFuaIENivel_Id');
    switch(grado){
      case 'I':
        if(g>=1 && g<=3){
          return true
        }
        break;
      case 'P':
        if(g>=4 && g<=9){
          return true
        }
        break;
      case 'S':
        if(g>=10 && g<=14){
          return true
        }
        break;
      default:
        return false;
    }
    return false;
  }
  getGrado(): string{
    let g: number = this.gG('nFuaIENivel_Id');
    switch(g){
      case 1:
      case 2:
      case 3:
        return `${g+2} AÑOS`;
      case 4:
      case 6:
      case 10:
      case 12:
        return `${g-(g<=6?3:9)}ERO`;
      case 5:
      case 11:
        return '2DO';
      case 7:
      case 8:
      case 9:
      case 13:
      case 14:
        return `${g-(g<=9?3:9)}TO`;
      default:
        return '';
    }
  }

  getSiNo(isTrue: number, force: boolean = false): string{
    if(isTrue==null || isTrue==undefined) return '';
    if(isTrue==1){
      return 'SI'
    }else{
      if(force){
        return 'NO';
      }
    }
    return '';
  }
  getBlSiNo(isTrue: number, force: boolean = false): string{
    if (isTrue === null || isTrue === undefined) {
      return '';
    }
  
    switch (isTrue) {
      case 0:
        return '';
      case 1:
        return 'SI';
      case 2:
        return 'NO';
      default:
        return '';
    }

  }
 
  getX(isTrue: number, force: boolean = false): string{
    if(isTrue==null || isTrue==undefined) return '';
    if(isTrue==1){
      return 'X'
    }else{
      if(force){
        return '';
      }
    }
    return '';
  }
  getTamizaje(val: number): string{
    if(val==1) return 'PATOLOGICO';
    if(val==2) return 'NORMAL';
	return 'NA';
  }

  getTimePart(time: string, type: string): string{
    if(time==undefined) return '';
    let position: number = 0
    switch(type){
      case 'H':
        break;
      case 'M':
        position = 3;
        break;
    }
    return time.substr(position,2);
  }

  gDatePart(date: string, type: string, position: number): string{
    if(date==null || date=='') return '';
    //yyyy-mm-dd
    //0123456789
    switch(type){
      case 'Y':
        position = 0+position-1;
        break;
      case 'M':
        position = 5+position-1;
        break;
      case 'D':
        position = 8+position-1;
        break;
    }
    return date.substr(position,1);
  }

  

  existDataInList(dxList: object[], listName: string): boolean{
    return dxList.some((dx)=>{
      return this.hasItems(dx, listName);
    })
  }
  hasItems(dx: object, listName: string): boolean{
    let items: any[] =  dx[listName] || [];
    return items.length>0;
  }

  isEmpty(listName: string): boolean{
    return !this.gDx().some((dx: Dx)=>{
      let myList: any[] = dx[listName];
      return myList && myList.length>0;
    })
  }

  async savePDF(){
    this.api.setLoader('pdf');
    let content: Element = document.getElementById('fua');
    let options = {
      margin: 1,
      filename: `FUA_${this.fua_id}_${(new Date()).toISOString().replace(/^(.*)\.\d{3}Z/,'$1').replace(/[^\d]/g,'')}.pdf`,
      image: {type: 'jpeg', quality: 0.98},
      //html2canvas: {dpi: 72, letterRendering: true},
      html2canvas: {
        scale: 3,
        y: 0,
        scrollY: 0,
        //bottom: 20,
        onrendered: function(){}
      },//VALIDO
      pagebreak: { mode: ['css']},
      jsPDF: {
        orientation: 'p',
        //unit: 'px', hotfixes: ["px_scaling"],
        format: 'legal',//a4
        putOnlyUsedFonts:true,
        //floatPrecision: 16
      }
    }
    
    html2pdf()
    .from(content)
    .set(options)
    .save();

    setTimeout(()=>{
      this.api.remLoader('pdf');
    },2000);
  }

  
  imprimir() {
    window.print();
  }
}
