import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirma-entrega-dispositivo',
  templateUrl: './confirma-entrega-dispositivo.component.html',
  styleUrls: ['./confirma-entrega-dispositivo.component.css']
})
export class ConfirmaEntregaDispositivoComponent implements OnInit {

  @Input() dForm: UntypedFormGroup;

  min: number = 1;
  max: number;
  entrega = new UntypedFormControl(0);
  total: number;
  nombre: string;

  constructor(private modalRef: NgbActiveModal) {}

  ngOnInit(): void {
    this.max = this.calMax();
    this.nombre = `${this.getV('sProCodigo')} - ${this.getV('sProNombre')} (${this.getV('sProPresentacion')} - ${this.getV('sProCaracteristicas')})`;

    this.entrega.setValidators([Validators.required, Validators.min(this.min), Validators.max(this.max)]);
    this.entrega.updateValueAndValidity();
    
    this.total = this.getV('nDiaProEntregado');
    this.entrega.valueChanges.subscribe((value)=>{
      this.total = this.calTotal(value);
    })
  }

  private getV(key: string): any{
    return this.dForm.get(key).value
  }

  calTotal(value: number): number{
    return this.getV('nDiaProEntregado') + value;
  }

  calMax(): number{
    return (this.getV('nDiaProPrescripcion')-this.getV('nDiaProEntregado'));
  }

  close(){
    this.dForm.get('nDiaProEntregado').setValue(this.total);
    this.modalRef.close();
  }
  dismiss(){
    this.modalRef.dismiss()
  }

}
