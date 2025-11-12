import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-nueva-observacion',
  templateUrl: './nueva-observacion.component.html',
  styleUrls: ['./nueva-observacion.component.css']
})
export class NuevaObservacionComponent implements OnInit {

  @Input() obsForm: any;
  @Input() obsNum: number;
  isEdit: boolean = false;

  observacion = new UntypedFormControl('', [Validators.required, Validators.minLength(10)])

  dataForm: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    private modalRef: NgbActiveModal,
    private usersrv: UserService,
    private vt: ValidatorToolsService) { }

  ngOnInit(): void {
    this.dataForm = this.fb.group({
      Fua_Id: [0],
      FuaObservacion_Id: [0],
      Usuario_Id: this.usersrv.getUserId(),
      Usuario: this.usersrv.getUserFullName(),
      Observacion: ['', [Validators.required, Validators.minLength(10)]],
      Fecha_Act: [(new Date()).toISOString()]
    });

    if(this.obsForm!=undefined){
      this.dataForm = this.obsForm;
      this.observacion.setValue(this.dataForm.get('Observacion').value)
      this.isEdit = true;
    }
  }

  close(){
    this.dataForm.get('Observacion').setValue(this.observacion.value);
    this.modalRef.close(this.dataForm);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

}
