import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NuevoDispositivoComponent } from './../../../modals/diagnostico/nuevo-dispositivo/nuevo-dispositivo.component';
import { DiagnosticoDispositivo } from './../../../models/diagnostico-dispositivo';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-diagnostico-dispositivos',
  templateUrl: './diagnostico-dispositivos.component.html',
  styleUrls: ['./diagnostico-dispositivos.component.css']
})
export class DiagnosticoDispositivosComponent implements OnInit {

  @Output() listen_data = new EventEmitter<UntypedFormGroup>();
  @Input() data: any;
  @Input() isCreator: boolean = false;

  constructor(
    private fb: UntypedFormBuilder,
    private modal: NgbModal,
    private usersrv: UserService) { }

  ngOnInit(): void {
  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }

  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  cantEdit(index): boolean{
    const entregado = this.getData().at(index).get('nDiaProEntregado').value;
    return entregado>0;
  }
  cantDel(index): boolean{
    const entregado = this.getData().at(index).get('nDiaProEntregado').value;
    return entregado>0;
  }

  edit(index: number){

  }
  remove(index: number){
    this.getData().removeAt(index);
  }

  newData(){
    this.modal.open(NuevoDispositivoComponent, {size: 'lg'})
    .result.then((data) => {
      this.addData(data);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  addData(data: DiagnosticoDispositivo){
    let x = this.fb.group({

      DiaProductoSanitario_Id: [0],
      Diagnostico_Id: [0],
      ProductoSanitario_Id: [data.ProductoSanitario_Id],
      nDiaProPrescripcion: [0],
      nDiaProEntregado: [0],
      dDiaProFecha_Act: (new Date()).toISOString(),
      nDiaProUsuario_Id: this.usersrv.getUserId(),

      
      sProCodigo: [data.sProCodigo],
      sProNombre: [data.sProNombre],
      sProPresentacion: [data.sProPresentacion],
      sProCaracteristicas: [data.sProCaracteristicas]
    })
    this.listen_data.emit(x);
  }

}
