import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirma-entrega',
  templateUrl: './confirma-entrega.component.html',
  styleUrls: ['./confirma-entrega.component.css']
})
export class ConfirmaEntregaComponent implements OnInit {

  @Input() dTitle: string;
  @Input() dForm: UntypedFormGroup;

  min: number = 1;
  max: number;
  entrega = new UntypedFormControl(0);
  total: number;
  nombre: string;

  constructor(private modalRef: NgbActiveModal) {}

  ngOnInit(): void {
    this.max = this.calMax();
    this.nombre = `${this.getV('codigo')} - ${this.getV('nombre')} (${this.getV('ff')} - ${this.getV('concentracion')})`;

    this.entrega.setValidators([Validators.required, Validators.min(this.min), Validators.max(this.max)]);
    this.entrega.updateValueAndValidity();
    
    this.total = this.getV('entregado');
    this.entrega.valueChanges.subscribe((value)=>{
      this.total = this.calTotal(value);
    })
  }

  private getV(key: string): any{
    return this.dForm.get(key).value
  }

  calTotal(value: number): number{
    return this.getV('entregado') + value;
  }

  calMax(): number{
    return (this.getV('prescripcion')-this.getV('entregado'));
  }

  close(){
    this.dForm.get('entregado').setValue(this.total);
    this.modalRef.close();
  }
  dismiss(){
    this.modalRef.dismiss()
  }

}
