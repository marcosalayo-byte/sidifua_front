import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CodPrestacionDTO } from '../models/cod-prestacion-dto';
import { IpressDTO } from '../models/ipress-dto';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class DataListService {

  select_ipress: IpressDTO;
  select_ipress$ = new BehaviorSubject<IpressDTO>(null);


  current_ipress: number = 0;
  current_ipress$ = new BehaviorSubject<number>(0);

  ipress: IpressDTO[] = [];
  ipress$ = new BehaviorSubject<IpressDTO[]>([]);

  codPrestacion: CodPrestacionDTO[] = [];
  codPrestacion$ = new BehaviorSubject<CodPrestacionDTO[]>([]);

  constructor(private api: ApiService) { }

  private checkIpress(){
    if(this.ipress.length==0){
      this.api.query('Ipress/GetDataSelect',{Estado: 1}).subscribe((d)=>{
        this.setIpress(d.bodyResponse);
      })
    }
  }

  searchByIpressId(ipress_id: number): IpressDTO{
    if(this.ipress.length==0){
      //console.log('Ipress List empty');
      return;
    }
    return this.ipress.find((i)=>i.value==ipress_id);
  }
  setSelectIpress(select_ipress: IpressDTO){
    if(select_ipress == undefined){
      console.log('Select Ipress not set');
      return;
    }
    this.select_ipress = select_ipress;
    this.select_ipress$.next(this.select_ipress);
  }
  getSelectIpress(): IpressDTO{
    return this.select_ipress;
  }
  getSelectIpressObs(): Observable<IpressDTO>{
    return this.select_ipress$.asObservable();
  }

  getIpressObs(): Observable<IpressDTO[]>{
    this.checkIpress();
    return this.ipress$.asObservable();
  }
  setIpress(ipress: IpressDTO[]){
    this.ipress = ipress;
    this.refreshIpress();
  }
  getIpress(): IpressDTO[]{
    this.checkIpress();
    return this.ipress;
  }
  private refreshIpress(){
    this.ipress$.next(this.ipress);
  }
  setCurrentIpress(ipress: number){
    this.current_ipress = ipress;
    this.current_ipress$.next(this.current_ipress);

    let select = this.searchByIpressId(ipress);
    if(select==undefined) return;
    this.setSelectIpress(select);
  }
  getCurrentIpress(): number{
    return this.current_ipress;
  }
  getCurrentIpressObs(): Observable<number>{
    return this.current_ipress$.asObservable();
  }


  private checkCodPrestacion(){
    if(this.codPrestacion.length==0){
      this.api.query('Prestacion/GetDataSelect',{Estado: 1}).subscribe((d)=>{
        this.setCodPrestacion(d.bodyResponse);
      })
    }
  }
  setCodPrestacion(codPrestacion: CodPrestacionDTO[]){
    this.codPrestacion = codPrestacion;
    this.refreshCodPrestacion();
  }
  getCodPrestacionObs(): Observable<CodPrestacionDTO[]>{
    this.checkCodPrestacion();
    return this.codPrestacion$.asObservable();
  }
  getCodPrestacion(): CodPrestacionDTO[]{
    this.checkCodPrestacion();
    return this.codPrestacion;
  }
  private refreshCodPrestacion(){
    this.codPrestacion$.next(this.codPrestacion);
  }


  searchIn(dataList: any[], findParam: any[], text: string): any[]{
    return dataList.filter((item)=>{
      const term = text.toLocaleLowerCase();
      return findParam.some((param)=>{
        let data: string = item[param];
        if(data.toLocaleLowerCase().includes(term)){
          return true;
        }
      })
    })
  }

  /*getProductoList(): DiagnosticoProducto[]{
    return fuaProductosList;
  }
  searchProducto(text: string): DiagnosticoProducto[]{
    return this.getProductoList().filter((item)=>{
      const term = text.toLowerCase();
      return item.sMedCodigoSISMED.toLowerCase().includes(term)
            || item.sMedNombre.toLowerCase().includes(term)
            || item.sMedPresentacion.toLowerCase().includes(term)
            || item.sMedConcentracion.toLowerCase().includes(term);
    })
  }
  getDataProducto(Medicamento_Id: number, param: string): any{
    let producto = this.getProductoList().find((item)=>item.Medicamento_Id==Medicamento_Id);
    if(producto!=undefined){
      return producto[param];
    }
  }

  getDispositivoList(): DiagnosticoDispositivo[]{
    return fuaDispositivosList;
  }
  searchDispositivo(text: string): DiagnosticoDispositivo[]{
    return this.getDispositivoList().filter((item)=>{
      const term = text.toLowerCase();
      return item.sProCodigo.toLowerCase().includes(term)
            || item.sProNombre.toLowerCase().includes(term)
            || item.sProPresentacion.toLowerCase().includes(term)
            || item.sProCaracteristicas.toLowerCase().includes(term);
    })
  }
  getDataDispositivo(codigo: number, param: string): any{
    let producto = this.getDispositivoList().find((item)=>item.ProductoSanitario_Id==codigo);
    if(producto!=undefined){
      return producto[param];
    }
  }

  getProcedimientoList(): DiagnosticoProcedimiento[]{
    return fuaProcedimientosList;
  }
  searchProcedimiento(text: string): DiagnosticoProcedimiento[]{
    return this.getProcedimientoList().filter((item)=>{
      const term = text.toLowerCase();
      return item.sPrcCodigo.toLowerCase().includes(term)
            || item.sPrcNombre.toLowerCase().includes(term);
    })
  }
  getDataProcedimiento(codigo: number, param: string): any{
    let producto = this.getProcedimientoList().find((item)=>item.Procedimiento_Id==codigo);
    if(producto!=undefined){
      return producto[param];
    }
  }

  getSubcomponenteList(): DiagnosticoSubcomponente[]{
    return fuaSubcomponentesList;
  }
  searchSubcomponente(text: string): DiagnosticoSubcomponente[]{
    return this.getSubcomponenteList().filter((item)=>{
      const term = text.toLowerCase();
      return item.sSubCodigo.toLowerCase().includes(term)
            || item.sSubNombre.toLowerCase().includes(term);
    })
  }
  getDataSubcomponente(codigo: number, param: string): any{
    let producto = this.getSubcomponenteList().find((item)=>item.SubComponente_Id==codigo);
    if(producto!=undefined){
      return producto[param];
    }
  }*/
}
