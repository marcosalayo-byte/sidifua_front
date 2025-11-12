import { Component, EventEmitter, OnInit, Output, ViewChild, Input } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbModalConfig, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { eModulo } from './../../..//models/user-dto';
import { UserService } from './../../../services/user.service';
import { NuevoDiagnosticoComponent } from './../../../modals/diagnostico/nuevo-diagnostico/nuevo-diagnostico.component';
import { Dx } from './../../../models/dx';
import { ToastService } from './../../../services/toast.service';

@Component({
  selector: 'app-diagnostico',
  templateUrl: './diagnostico.component.html',
  styleUrls: ['./diagnostico.component.css']
})
export class DiagnosticoComponent implements OnInit {
  @Input() idIPress: number;
  @Output() listen_logs = new EventEmitter();

  dataForm: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    private modal: NgbModal,
    private modalConfig: NgbModalConfig,
    private usersrv: UserService,
    private toastr: ToastService) {
    this.modalConfig.backdrop = 'static';
    this.modalConfig.keyboard = false;
  }
  
  get f(){ return this.dataForm.controls; }

  ngOnInit(): void {	
    this.dataForm = this.fb.group({
      Fua_Id: [null, Validators.required],//null para validar que es invalido
      LstDiagnostico: this.fb.array([])
    });

    //actualiza FUA_ID si se actualiza (como cuando se crea una nueva fua)
    this.get('Fua_Id').valueChanges.subscribe((value)=>{
      console.log('Actualiando Fua_Id de Dxs a',value);
      let dxs: any[] = this.getDx().value;
      dxs.forEach((dx: Dx, index)=>{
        //let dx_new: Dx = JSON.parse(JSON.stringify(dx));
        //dx_new.Fua_Id = value;
        //this.updDx(dx_new,index);
        this.getDx().at(index).patchValue({Fua_Id:value});
        console.log('Actualiando Fua_Id hijo:',index,'a',value);
      })
      console.log('Dxs actualizado de los hijos',this.getDx().value);
    })

    if(!this.hasPermissionDiagnostico()){
      this.dataForm.disable();
    }
  }

  checkIfDxsFuaIdIsValid(): boolean{
    let dxs: Dx[] = this.getDx().value;
    console.log('[DIAGNOSTICO] checkIfDxsFuaIdIsValid',dxs);
    if(dxs.length==0 && (this.getV('Fua_Id')!==0 || this.getV('Fua_Id')!==null)) return true;
    return dxs.filter((i)=>i.Fua_Id===0||i.Fua_Id===null).length==0;
  }

  checkIfHasDxs(): boolean{
    let dxs: Dx[] = this.getDx().value;
    return dxs.length>0;
  }

  hasPermissionDiagnostico():boolean{
    return this.usersrv.hasPermission(eModulo.DIAGNOSTICO);
  }

  getDx(): UntypedFormArray{
    return this.get('LstDiagnostico') as UntypedFormArray;
  }
  getDxV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }
  addDx(dx){
    //let opt = this.fb.group(dx);
    this.getDx().push(dx);
  }
  updDx(dx,index){
    //let opt = this.fb.group(dx);
    this.getDx().at(index).updateValueAndValidity(dx);
  }

  private get(control: string): AbstractControl{
    return this.dataForm.get(control);
  }

  private getV(control: string): any{
    return this.get(control).value;
  }
  private setV(control: string, value: any){
    this.dataForm.get(control).setValue(value);
  }

  private setDisable(control: string|string[], value: any = ''){
    let controls: string[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      this.get(control).setValue(value);
      this.get(control).disable();
    })
  }
  private setEnable(control: string|string[]){
    let controls: string[] = [];
    if(!Array.isArray(control)){
      controls.push(control);
    }else{
      controls = control;
    }
    controls.forEach((control)=>{
      this.get(control).enable();
    })
  }

  nuevoDiagnostico(){

    if(!this.hasPermissionDiagnostico()){
      this.toastr.error('No tienes permisos para crear diagnostico');
      return;
    }

	console.log('IdIpress', this.idIPress);
    const modal = this.modal.open(NuevoDiagnosticoComponent, {size: 'xl'});
    modal.componentInstance.dxFua_Id = this.getV('Fua_Id');
	console.log('IdIPress en Diagnostico:', this.idIPress);
	modal.componentInstance.idIPress = this.idIPress;
    modal.result.then((dx: UntypedFormGroup) => {
      console.log('Create Dx',dx)

      //DEBEMOS AGREGAR UN ID A DX PARA LO DE LAS LISTAS
      let dx_id = (this.getDx().length+1)*-1;
      dx.get('Diagnostico_Id').setValue(dx_id);
      this.addDxIdToDx(dx,dx_id);
      console.log('NUEVO DIAGNOSTICO + DX_ID',dx);

      this.addDx(dx);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  editarDiagnostico(index: number){
    const modal = this.modal.open(NuevoDiagnosticoComponent, {size: 'xl'});

    modal.componentInstance.dxFua_Id = this.getV('Fua_Id');
    modal.componentInstance.dxForm = this.getDx().at(index);
    modal.componentInstance.dxNum = index+1;

    modal
    .result.then((dx) => {
      console.log('Update Dx',dx)

      //DEBEMOS AGREGAR UN ID A LOS NUEVOS PARA LO DE LAS LISTAS
      let dx_id = dx.get('Diagnostico_Id').value;
      this.addDxIdToDx(dx,dx_id);
      console.log('NUEVO DIAGNOSTICO ACTUALIZADO + DX_ID',dx);
      
      this.updDx(dx,index);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  private addDxIdToDx(dxForm: UntypedFormGroup, dx_id: number){
    let productos: UntypedFormGroup[] = dxForm.get('LstDiagnostico_Medicamento').value;
    productos.forEach((d, index)=>{
      (dxForm.get('LstDiagnostico_Medicamento') as UntypedFormArray).at(index).get('Diagnostico_Id').setValue(dx_id);
    })
    let dispositivos: UntypedFormGroup[] = dxForm.get('LstDiagnostico_ProductoSanitario').value;
    if(dispositivos.length>0){
      dispositivos.forEach((d,index)=>{
        (dxForm.get('LstDiagnostico_ProductoSanitario') as UntypedFormArray).at(index).get('Diagnostico_Id').setValue(dx_id);
      })
    }
    let procedimientos: UntypedFormGroup[] = dxForm.get('LstDiagnostico_Procedimiento').value;
    if(procedimientos.length>0){
      procedimientos.forEach((d,index)=>{
        (dxForm.get('LstDiagnostico_Procedimiento') as UntypedFormArray).at(index).get('Diagnostico_Id').setValue(dx_id);
      })
    }
    let subcomponentes: UntypedFormGroup[] = dxForm.get('LstDiagnostico_SubComponente').value;
    if(subcomponentes.length>0){
      subcomponentes.forEach((d,index)=>{
        (dxForm.get('LstDiagnostico_SubComponente') as UntypedFormArray).at(index).get('Diagnostico_Id').setValue(dx_id);
      })
    }
  }

  eliminarDiagnostico(index: number){
    this.getDx().removeAt(index);
  }

  perDiagnostico(): boolean{
    return this.usersrv.hasPermission(eModulo.DIAGNOSTICO);
  }

  cantDelete(index: number): boolean{
    let dx: Dx = this.getDx().at(index).value;

    let has_Producto: boolean = dx.LstDiagnostico_Medicamento.filter((i)=>i.nDiaMedEntregado!=0).length>0;
    let has_Dispositivo: boolean = dx.LstDiagnostico_ProductoSanitario.filter((i)=>i.nDiaProEntregado!=0).length>0;

    //console.log('[DIAGNOSTICO] cantDelete() hay producto o dispositivo entregado',has_Producto,has_Dispositivo);
    return (has_Producto || has_Dispositivo);
  }

  sendLog(data){
    console.log('[DIAGNOSTICO] ENVIANDO LOGS A FUA-NUEVO',data);
    this.listen_logs.emit(data);
  }

}
