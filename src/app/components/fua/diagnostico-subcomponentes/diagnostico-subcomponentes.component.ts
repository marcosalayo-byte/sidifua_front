import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DiagnosticoSubcomponente } from './../../../models/diagnostico-subcomponente';
import { NuevoSubcomponenteComponent } from './../../../modals/diagnostico/nuevo-subcomponente/nuevo-subcomponente.component';
import { UserService } from './../../../services/user.service';
import { ValidatorToolsService } from './../../../services/validator-tools.service';

@Component({
  selector: 'app-diagnostico-subcomponentes',
  templateUrl: './diagnostico-subcomponentes.component.html',
  styleUrls: ['./diagnostico-subcomponentes.component.css']
})
export class DiagnosticoSubcomponentesComponent implements OnInit {

  public mostrarDiv: boolean = false; //provicional JLRU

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
    return (this.getData().at(index).get('sDiaSubResultado').value!='');
  }
  cantDel(index): boolean{
    return (this.getData().at(index).get('sDiaSubResultado').value!='');
  }

  edit(index: number){

  }
  remove(index: number){
    this.getData().removeAt(index);
  }

  newData(){
    this.modal.open(NuevoSubcomponenteComponent, {size: 'lg'})
    .result.then((data) => {
      this.addData(data);
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  addData(data: DiagnosticoSubcomponente){
    let x = this.fb.group({

      DiaSubComponente_Id: [0],
      Diagnostico_Id: [0],
      SubComponente_Id: [data.SubComponente_Id],
      sDiaSubPrescripcion: [''],
      sDiaSubEje: [''],
      sDiaSubResultado: [''],
      sDiaSubNoTicket: [''],
      sDiaSubPo: [''],
      dDiaSubFecha_Act: (new Date()).toISOString(),
      nDiaSubUsuario_Id: this.usersrv.getUserId(),

      sSubCodigo: [data.sSubCodigo],
      sSubNombre: [data.sSubNombre],
    })
    this.listen_data.emit(x);
  }

  onlyNumbers(p: UntypedFormGroup){
    if(!p.get('sDiaSubPrescripcion').touched){
      this.vt.subsForceNumeric(
        p.get('sDiaSubPrescripcion')
      );
      let val = p.get('sDiaSubPrescripcion').value;
      p.get('sDiaSubPrescripcion').setValue(val);
      p.get('sDiaSubPrescripcion').markAsTouched();
    }
  }

}
