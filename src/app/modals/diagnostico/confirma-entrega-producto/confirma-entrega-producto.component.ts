import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirma-entrega-producto',
  templateUrl: './confirma-entrega-producto.component.html',
  styleUrls: ['./confirma-entrega-producto.component.css']
})
export class ConfirmaEntregaProductoComponent implements OnInit {

  @Input() dForm: UntypedFormGroup;

  min: number = 1;
  max: number;
  entrega = new UntypedFormControl(0);
  total: number;
  nombre: string;

  constructor(private modalRef: NgbActiveModal) {}

  ngOnInit(): void {
    this.max = this.calMax();
    this.nombre = `${this.getV('sMedCodigoSISMED')} - ${this.getV('sMedNombre')} (${this.getV('sMedPresentacion')} - ${this.getV('sMedConcentracion')})`;

    this.entrega.setValidators([Validators.required, Validators.min(this.min), Validators.max(this.max)]);
    this.entrega.updateValueAndValidity();
    
    this.total = this.getV('nDiaMedEntregado');
    this.entrega.valueChanges.subscribe((value)=>{
      this.total = this.calTotal(value);
    })
  }

  private getV(key: string): any{
    return this.dForm.get(key).value
  }

  calTotal(value: number): number{
    return this.getV('nDiaMedEntregado') + value;
  }

  calMax(): number{
    return (this.getV('nDiaMedPrescripcion')-this.getV('nDiaMedEntregado'));
  }

  close(){
    this.dForm.get('nDiaMedEntregado').setValue(this.total);
    this.modalRef.close();
  }
  dismiss(){
    this.modalRef.dismiss()
  }

}
