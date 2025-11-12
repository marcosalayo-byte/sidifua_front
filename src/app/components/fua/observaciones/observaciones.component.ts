import { Component, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NuevaObservacionComponent } from './../../../modals/observacion/nueva-observacion/nueva-observacion.component';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-observaciones',
  templateUrl: './observaciones.component.html',
  styleUrls: ['./observaciones.component.css']
})
export class ObservacionesComponent implements OnInit {

  dataForm: UntypedFormGroup;
  constructor(
    private fb: UntypedFormBuilder,
    private usersrv: UserService,
    private modal: NgbModal
    ) { }

  ngOnInit(): void {
    this.dataForm = this.fb.group({
      Fua_Id: [null, Validators.required],
      User_Id: [this.usersrv.getUserId(), Validators.required],
      LstFUA_Observacion: this.fb.array([])
    })

    //actualiza FUA_ID si se actualiza (como cuando se crea una nueva fua)
    this.dataForm.get('Fua_Id').valueChanges.subscribe((value)=>{
      console.log('Actualiando Fua_Id de Obs a',value);
      let obs: any[] = this.getData().value;
      obs.forEach((dx, index)=>{
        this.getData().at(index).patchValue({Fua_Id:value});
        console.log('Actualiando Fua_Id hijo:',index,'a',value);
      })
      console.log('Obs actualizado de los hijos',this.getData().value);
    })
  }

  getData(): UntypedFormArray{
    return this.dataForm.get('LstFUA_Observacion') as UntypedFormArray;
  }
  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  cantEdit(fa: UntypedFormArray): boolean{
    return this.getDataV(fa,'Usuario_Id')!=this.usersrv.getUserId();
  }
  cantDel(fa: UntypedFormArray): boolean{
    /*if(this.usersrv.isAdmin()){
      return false;
    }*/
    return this.getDataV(fa,'Usuario_Id')!=this.usersrv.getUserId();
  }

  newData(){
    this.modal.open(NuevaObservacionComponent)
    .result.then((dx) => {
      console.log('Create Obs',dx)
      this.addData(dx);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  edit(index: number){
    const modal = this.modal.open(NuevaObservacionComponent);

    modal.componentInstance.obsForm = this.getData().at(index);
    modal.componentInstance.obsNum = index+1;

    modal
    .result.then((data) => {
      console.log('Update Obs',data)
      this.updData(data,index);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  remove(index: number){
    this.getData().removeAt(index);
  }

  addData(data){
    this.getData().push(data);
  }
  updData(data, index: number){
    //data = this.fb.group(data);
    this.getData().at(index).updateValueAndValidity(data);
  }

  checkIfObsFuaIdIsValid(): boolean{
    let obs: any[] = this.getData().value;
    console.log('[OBSERVACIONES] checkIfObsFuaIdIsValid',obs);
    if(this.dataForm.get('Fua_Id').value!==0 || this.dataForm.get('Fua_Id').value!==null){
      return true;
    }
    return obs.filter((i)=>i.Fua_Id===0||i.Fua_Id===null).length==0;
  }

  checkIfHasObs(): boolean{
    let obs: any[] = this.getData().value;
    return obs.length>0;
  }

}
