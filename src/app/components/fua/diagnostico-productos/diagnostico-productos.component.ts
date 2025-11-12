import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators, ValidatorFn, AbstractControl } from '@angular/forms';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { DataListService } from './../../../services/data-list.service';
import { NuevoProductoComponent } from './../../../modals/diagnostico/nuevo-producto/nuevo-producto.component';
import { DiagnosticoProducto } from './../../../models/diagnostico-producto';
import { UserService } from './../../../services/user.service';

export function prescripcionMaxValidator(stockKey: string, entregadoKey: string): ValidatorFn {
  return (group: AbstractControl) => {
    const stock = group.get(stockKey)?.value ?? 0;
    const entregado = group.get(entregadoKey)?.value ?? 0;
    const prescripcion = group.get('nDiaMedPrescripcion')?.value ?? 0;
    const maxPermitido = stock - entregado;

    if (prescripcion > maxPermitido) {
      group.get('nDiaMedPrescripcion')?.setErrors({
        ...group.get('nDiaMedPrescripcion')?.errors,
        max: {
          actual: prescripcion,
          max: maxPermitido
        }
      });
    } else {
      // Solo borra el error 'max', no los demás
      const errors = group.get('nDiaMedPrescripcion')?.errors;
      if (errors?.max) {
        delete errors.max;
        if (Object.keys(errors).length === 0) {
          group.get('nDiaMedPrescripcion')?.setErrors(null);
        } else {
          group.get('nDiaMedPrescripcion')?.setErrors(errors);
        }
      }
    }
    return null;
  };
}

@Component({
  selector: 'app-diagnostico-productos',
  templateUrl: './diagnostico-productos.component.html',
  styleUrls: ['./diagnostico-productos.component.css']
})

export class DiagnosticoProductosComponent implements OnInit {

  @Output() listen_data = new EventEmitter<UntypedFormGroup>();
  @Input() data: any;
  @Input() isCreator: boolean = false;
  @Input() idIPress: number;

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
    const entregado = this.getData().at(index).get('nDiaMedEntregado').value;
    return entregado>0;
  }
  cantDel(index): boolean{
    const entregado = this.getData().at(index).get('nDiaMedEntregado').value;
    return entregado>0;
  }

  edit(index: number){

  }
  remove(index: number){
    this.getData().removeAt(index);
  }

  newData(){
    const modalRef = this.modal.open(NuevoProductoComponent, {size: 'lg'});
    modalRef.componentInstance.idIPress = this.idIPress;
	modalRef.result.then((data) => {
      this.addData(data);
      console.log('data ==========>',data)
    }, (reason) => {
      console.log('rejected',reason)
    });
  }

  addData(data: DiagnosticoProducto){
    let x = this.fb.group({

      Diagnostico_Id: [0],
      DiaMedicamento_Id: [0],
      Medicamento_Id: [data.Medicamento_Id],
      nDiaMedPrescripcion: [0],                 //Este valor es el que 
      sDiaMedIndicacion: [''],                 // JLRU Este valor sera la indicacion
      nDiaMedEntregado: [0],
	  nStoStock: [data.nStoStock || 0],
      dDiaMedFecha_Act: (new Date()).toISOString(),
      nDiaMedUsuario_Id: this.usersrv.getUserId(),

      
      sMedCodigoSISMED: [data.sMedCodigoSISMED],
      sMedNombre: [data.sMedNombre],
      sMedPresentacion: [data.sMedPresentacion],
      sMedConcentracion: [data.sMedConcentracion]
    }, { validators: prescripcionMaxValidator('nStoStock', 'nDiaMedEntregado') });
    this.listen_data.emit(x);
  }

}
