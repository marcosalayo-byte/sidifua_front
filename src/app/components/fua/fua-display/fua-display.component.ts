import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common'; // Importar CommonModule
import { Dx } from './../../../models/dx';
import { General } from './../../../models/general';
import { Triaje } from './../../../models/triaje';
import { Vacunas } from './../../../models/vacunas';
import { Observacion } from './../../../models/observacion';
import { ShowCheckComponent } from './../../../utils/show-check/show-check.component';
// Importa tu componente ShowCheckComponent
// Asumiendo que es standalone, ej:
// import { ShowCheckComponent } from './../../../shared/show-check/show-check.component';

@Component({
  standalone: true,
  selector: 'app-fua-display',
  templateUrl: './fua-display.component.html', // Usaremos el HTML de fua-pdf
  styleUrls: ['./fua-display.component.css'], // Puedes copiar los estilos de fua-pdf
  imports: [
    CommonModule,
    ShowCheckComponent
  ]
})
export class FuaDisplayComponent implements OnChanges {
  // --- DATOS DE ENTRADA (Inputs) ---
  @Input() fGeneral: General | any = {};
  @Input() fTriaje: Triaje | any = {};
  @Input() fVacunas: Vacunas | any = {};
  @Input() fDx: Dx[] | any[] = [{}];
  @Input() fObs: Observacion[] | any[] = [{}];
  @Input() fDI: any = {};
  @Input() showTop: boolean = true; // Para controlar visibilidad
  @Input() showBottom: boolean = true; // Para controlar visibilidad

  private turnos: string[] = ['', 'M', 'T', 'N'];

  constructor() {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes.fGeneral && changes.fGeneral.currentValue) {
      console.log('FUA-DISPLAY: ¡Datos fGeneral recibidos!', changes.fGeneral.currentValue);
    }
    if (changes.fDx && changes.fDx.currentValue) {
      console.log('FUA-DISPLAY: ¡Datos fDx recibidos!', changes.fDx.currentValue);
    }
  }

  gG(name: string): any {
    let val: any = this.fGeneral[name];
    if (typeof val == 'number' && val === 0) return '';
    return val;
  }

  gT(name: string): any {
    let val: any = this.fTriaje[name];
    if (typeof val == 'number' && val === 0) return '';
    return val;
  }

  gTnro(name: string): any { let val: any = this.fTriaje[name];
    if(typeof val == 'number' && val===0) return val;
    return val; }
  gV(name: string): any { return this.fVacunas[name]; }
  gD(): any[] { return this.fDx; }
  gO(): Observacion[] { return this.fObs; }
  gDI(name: string): any { return this.fDI[name]; }
  gDx(): Dx[] { return this.fDx; }
  gDxData(index: number, key: string): any { return this.fDx[index][key]; }
  getFullVac(name: string): string { let vac = this.gV(name);
    let vacR = this.getVacR(this.gV(`n${name.substr(1)}R`));
    return `${vac} ${vacR}`.trim(); }
  private getVacR(val: number): string { if(val==1) return '(R)';
    return ''; }
  getIE(): string { let ie: string = this.gG('sFuaIE')||'';
    return ((this.gG('sFuaIE')||'') as string).toUpperCase().trim(); }
  getSeccion(): string { return ((this.gG('sFuaIESeccion')||'') as string).toUpperCase().trim(); }
  getTurno(): string { return this.turnos[this.gG('nFuaTurno')]; }
  isGrado(grado: string): boolean { let g: number = this.gG('nFuaIENivel_Id');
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
    return false; }
  getGrado(): string { let g: number = this.gG('nFuaIENivel_Id');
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
    } }
  getSiNo(isTrue: number, force: boolean = false): string { if(isTrue==null || isTrue==undefined) return '';
    if(isTrue==1){
      return 'SI'
    }else{
      if(force){
        return 'NO';
      }
    }
    return ''; }
  getBlSiNo(isTrue: number, force: boolean = false): string { if (isTrue === null || isTrue === undefined) {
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
    } }
  getX(isTrue: number, force: boolean = false): string { if(isTrue==null || isTrue==undefined) return '';
    if(isTrue==1){
      return 'X'
    }else{
      if(force){
        return '';
      }
    }
    return ''; }
  getTamizaje(val: number): string { if(val==1) return 'PATOLOGICO';
    if(val==2) return 'NORMAL';
	return 'NA'; }
  getTimePart(time: string, type: string): string { if(time==undefined) return '';
    let position: number = 0
    switch(type){
      case 'H':
        break;
      case 'M':
        position = 3;
        break;
    }
    return time.substr(position,2); }
  gDatePart(date: string, type: string, position: number): string { if(date==null || date=='') return '';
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
    return date.substr(position,1); }
  existDataInList(dxList: object[], listName: string): boolean { return dxList.some((dx)=>{
      return this.hasItems(dx, listName);
    }) }
  hasItems(dx: object, listName: string): boolean { let items: any[] =  dx[listName] || [];
    return items.length>0; }
  isEmpty(listName: string): boolean { return !this.gDx().some((dx: Dx)=>{
      let myList: any[] = dx[listName];
      return myList && myList.length>0;
    }) }

  // Asegúrate de que todas las funciones helper estén aquí
}
