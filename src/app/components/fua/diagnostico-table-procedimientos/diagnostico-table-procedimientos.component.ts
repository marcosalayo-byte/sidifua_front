import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { DxProcedimiento } from './../../../models/dx';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';
import { Observable } from 'rxjs';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-diagnostico-table-procedimientos',
  templateUrl: './diagnostico-table-procedimientos.component.html',
  styleUrls: ['./diagnostico-table-procedimientos.component.css']
})
export class DiagnosticoTableProcedimientosComponent implements OnInit {

  @Output() send_logs = new EventEmitter();
  @Input() data: any;

  nIdFua$    :number=0;

  constructor(private usersrv: UserService, private vt: ValidatorToolsService,private apiService: ApiService) { }

  ngOnInit(): void {

    this.obtenerIdFua().subscribe((valor) =>{
      this.nIdFua$=valor;
    });

  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }
  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  existProcedimientos(dxs: UntypedFormArray): boolean{
    let dxList: any[] =  dxs.controls;
    return dxList.some((dx)=>{
      return this.hasProcedimientos(dx);
    })
  }

  hasProcedimientos(dx: UntypedFormArray): boolean{
    let procedimientos: any[] =  dx.get('LstDiagnostico_Procedimiento').value;
    return procedimientos.length>0;
  }

  getProcedimientos(dx: UntypedFormArray): UntypedFormArray{
    return dx.get('LstDiagnostico_Procedimiento') as UntypedFormArray;
  }

  perProcedimientos(): boolean{
    return this.usersrv.hasPermission(eModulo.PROCEDIMIENTO);
  }

  changeProcedimiento(dx: UntypedFormArray){
    let dataForm: DxProcedimiento = (dx).value;
    let to_send = {
      id: dataForm.DiaProcedimiento_Id,
      sDiaPrcEje: dataForm.sDiaPrcEje,
      sDiaPrcResultado: dataForm.sDiaPrcResultado,
      nDiaPrcUsuario_Id: this.usersrv.getUserId()
    }
    let send = {
      type: 'procedimiento',
      data: to_send
    }
    console.log('[DIAGNOSTICO-TABLE-PROCEDIMIENTOS] CAMBIO PROCEDIMIENTO EJECUCION O RESULTADO',send);
    this.send_logs.emit(send);
  }

  onlyNumbers(p: UntypedFormGroup){
    if(!p.get('sDiaPrcEje').touched){
      this.vt.subsForceNumeric(
        p.get('sDiaPrcEje')
      );
      let val = p.get('sDiaPrcEje').value;
      p.get('sDiaPrcEje').setValue(val);
      p.get('sDiaPrcEje').markAsTouched();
    }
  }

  obtenerIdFua(): Observable<number> {
    return this.apiService.isIdFuaObs;
  }

  // Inicio de objetos
  setDataObj(obj: Object): void {
    this.data = obj;
  }

  getDatObj(): Object {
    return this.data;
  }
  // Fin de objetos
  verEnvio(a:any){
    console.log('entroooooooooooo');
    const nProcedimiento_Id = a.controls.Procedimiento_Id.value;

    console.log("Valor de DiaProcedimiento_Id:", nProcedimiento_Id);

    const obIDs = { Fua_Id: this.nIdFua$, Procedimiento_Id: nProcedimiento_Id };
    console.log("Valor de obIDs : ", obIDs);
    this.apiService.oClase=obIDs;
  }

}
