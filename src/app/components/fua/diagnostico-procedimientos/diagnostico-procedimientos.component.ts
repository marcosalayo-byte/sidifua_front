import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DiagnosticoProcedimiento } from './../../../models/diagnostico-procedimiento';
import { NuevoProcedimientoComponent } from './../../../modals/diagnostico/nuevo-procedimiento/nuevo-procedimiento.component';
import { UserService } from './../../../services/user.service';
import { ValidatorToolsService } from './../../../services/validator-tools.service';

@Component({
  selector: 'app-diagnostico-procedimientos',
  templateUrl: './diagnostico-procedimientos.component.html',
  styleUrls: ['./diagnostico-procedimientos.component.css']
})
export class DiagnosticoProcedimientosComponent implements OnInit {

  @Output() listen_data = new EventEmitter<UntypedFormGroup>();
  @Input() data: any;
  @Input() isCreator: boolean = false;

  constructor(
    private fb: UntypedFormBuilder,
    private modal: NgbModal,
    private usersrv: UserService,
    private vt: ValidatorToolsService) { }

  ngOnInit(): void {
  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }

  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  cantEdit(index): boolean{
    return (this.getData().at(index).get('sDiaPrcResultado').value!='');
  }
  cantDel(index): boolean{
    return (this.getData().at(index).get('sDiaPrcResultado').value!='');
  }

  edit(index: number){

  }
  remove(index: number){
    this.getData().removeAt(index);
  }

  newData(){
    this.modal.open(NuevoProcedimientoComponent, {size: 'lg'})
    .result.then((data) => {
      this.addData(data);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  addData(data: DiagnosticoProcedimiento){
    let x = this.fb.group({

      DiaProcedimiento_Id: [0],
      Diagnostico_Id: [0],
      Procedimiento_Id: [data.Procedimiento_Id],
      sDiaPrcIndicacion: [''],
      sDiaPrcEje: [''],
      sDiaPrcResultado: [''],
      dDiaPrcFecha_Act: (new Date()).toISOString(),
      nDiaPrcUsuario_Id: this.usersrv.getUserId(),


      sPrcCodigo: [data.sPrcCodigo],
      sPrcNombre: [data.sPrcNombre]
    })
    this.listen_data.emit(x);
  }

  onlyNumbers(p: UntypedFormGroup){
    if(!p.get('sDiaPrcIndicacion').touched){
      this.vt.subsForceNumeric(
        p.get('sDiaPrcIndicacion')
      );
      let val = p.get('sDiaPrcIndicacion').value;
      p.get('sDiaPrcIndicacion').setValue(val);
      p.get('sDiaPrcIndicacion').markAsTouched();
    }
  }

}
