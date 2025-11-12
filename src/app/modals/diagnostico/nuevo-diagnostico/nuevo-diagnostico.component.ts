import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';
import { ApiService } from './../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import { Cie10DTO } from './../../../models/cie10-dto';
import { ToastService } from './../../../services/toast.service';
import { BuscarCIEComponent } from '../buscar-cie/buscar-cie.component';

@Component({
  selector: 'app-nuevo-diagnostico',
  templateUrl: './nuevo-diagnostico.component.html',
  styleUrls: ['./nuevo-diagnostico.component.css']
})
export class NuevoDiagnosticoComponent implements OnInit {
  @Input() dxFua_Id: number = 0;
  @Input() dxForm: any;
  @Input() dxNum: number;
  @Input() idIPress: number;
  isEdit: boolean = false;

  isDCreator: boolean = false;

  dataForm: UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    private modalRef: NgbActiveModal,
    private usersrv: UserService,
    private vt: ValidatorToolsService,
    //private api: ApiService,
    //private toastr: ToastService,
    private modal: NgbModal
    ) {
      this.isDCreator = this.usersrv.hasPermission(eModulo.DIAGNOSTICO)
    }

  ngOnInit(): void {
    this.dataForm = this.fb.group({

      //control
      dDiaFecha_Act: (new Date()).toISOString(),
      nDiaUsuario_Id: this.usersrv.getUserId(),
      
      Diagnostico_Id: 0,//GENERAR
      Fua_Id: this.dxFua_Id,

      sDiaDescripcionIngreso: ['', Validators.required],
      sDiaTipoIngreso: ['', Validators.required],
      sDiaCIE10Ingreso: ['', Validators.required],
      sDiaDescripcionSalida: [''],
      sDiaTipoSalida: [''],
      sDiaCIE10Salida: [''],
      LstDiagnostico_Medicamento: this.fb.array([]),
      LstDiagnostico_ProductoSanitario: this.fb.array([]),
      LstDiagnostico_Procedimiento: this.fb.array([]),
      LstDiagnostico_SubComponente: this.fb.array([])
    })

console.log('IdIpress en NuevoDiagnostico', this.idIPress);
    if(this.dxForm!=undefined){
      //console.log('pass data', this.dxForm);
      this.dataForm = this.dxForm;
      this.isEdit = true;
    }

    /*this.dataForm.get('productos').valueChanges.subscribe((value)=>{
      console.log('nuevo diagnostico: productos cambio',value);
    })*/

    this.vt.subsForceAlfanumericWithPoint([
      this.get('sDiaCIE10Ingreso'),
      this.get('sDiaCIE10Salida')
    ]);
    this.vt.subsForceUpper([
      this.get('sDiaCIE10Ingreso'),
      this.get('sDiaCIE10Salida')
    ]);

    this.getData('sDiaCIE10Salida').valueChanges.subscribe((value)=>{
      if(value!=''){
        this.getData('sDiaTipoSalida').setValidators(Validators.required);
        this.getData('sDiaTipoSalida').updateValueAndValidity();
        this.getData('sDiaDescripcionSalida').setValidators(Validators.required);
        this.getData('sDiaDescripcionSalida').updateValueAndValidity();
      }else{
        this.getData('sDiaTipoSalida').clearValidators();
        this.getData('sDiaTipoSalida').updateValueAndValidity();
        this.getData('sDiaDescripcionSalida').clearValidators();
        this.getData('sDiaDescripcionSalida').updateValueAndValidity();
      }
    })
    /*this.getData('sDiaDescripcionSalida').valueChanges.subscribe((value)=>{
      if(value!=''){
        this.getData('sDiaTipoSalida').setValidators(Validators.required);
        this.getData('sDiaTipoSalida').updateValueAndValidity();
        this.getData('sDiaCIE10Salida').setValidators(Validators.required);
        this.getData('sDiaCIE10Salida').updateValueAndValidity();
      }else{
        this.getData('sDiaTipoSalida').clearValidators();
        this.getData('sDiaTipoSalida').updateValueAndValidity();
        this.getData('sDiaCIE10Salida').clearValidators();
        this.getData('sDiaCIE10Salida').updateValueAndValidity();
      }
    })*/
  }

  private get(control: string): AbstractControl{
    return this.dataForm.get(control);
  }

  getData(name: string): UntypedFormArray{
    return this.dataForm.get(name) as UntypedFormArray;
  }

  getDxNum(){
    if(!this.isEdit) return;
    return this.dxNum;
  }

  close(){
    this.modalRef.close(this.dataForm);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  getProductos(): UntypedFormArray{
    return this.getData('LstDiagnostico_Medicamento');
  }
  addProducto(data){
    this.getProductos().push(data);
    console.log('addProducto',data);
  }

  getDispositivos(): UntypedFormArray{
    return this.getData('LstDiagnostico_ProductoSanitario');
  }
  addDispositivo(data){
    this.getDispositivos().push(data);
    console.log('addDispositivo',data);
  }

  getProcedimientos(): UntypedFormArray{
    return this.getData('LstDiagnostico_Procedimiento');
  }
  addProcedimiento(data){
    this.getProcedimientos().push(data);
    console.log('addProcedimiento',data);
  }

  getSubcomponentes(): UntypedFormArray{
    return this.getData('LstDiagnostico_SubComponente');
  }
  addSubcomponente(data){
    this.getSubcomponentes().push(data);
    console.log('addSubcomponente',data);
  }

  buscarCIEIngreso(){
    const modal = this.modal.open(BuscarCIEComponent);
    modal.result
    .then((cie10: Cie10DTO)=>{
      this.get('sDiaCIE10Ingreso').setValue(cie10.sCieCodigo);
      this.get('sDiaDescripcionIngreso').setValue(cie10.sCieDescripcion);
    })
    //this.buscarCIE(this.get('sDiaCIE10Ingreso'),this.get('sDiaDescripcionIngreso'),'cie10_ingreso');
  }
  buscarCIESalida(){
    const modal = this.modal.open(BuscarCIEComponent);
    modal.result
    .then((cie10: Cie10DTO)=>{
      this.get('sDiaCIE10Salida').setValue(cie10.sCieCodigo);
      this.get('sDiaDescripcionSalida').setValue(cie10.sCieDescripcion);
    })
    //this.buscarCIE(this.get('sDiaCIE10Salida'),this.get('sDiaDescripcionSalida'),'cie10_salida');
  }

  /*buscarCIE(cie10: AbstractControl, cie10Desc: AbstractControl, loader: string){
    let req = {
      sCieCodigo: cie10.value
    }

    this.api.setLoader(loader);
    this.api.query('CIE10/Buscar',req).subscribe((d)=>{
      this.api.remLoader(loader);
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        let cie: Cie10DTO = d.bodyResponse;
        if(cie==null){
          cie10Desc.setValue('');
          this.toastr.warning('CIE-10 inexistente.');
        }else{
          cie10Desc.setValue(cie.sCieDescripcion);
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    ()=>{
      this.api.remLoader(loader);
    })
  }*/

}
