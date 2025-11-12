import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { ValidatorToolsService } from './../../../services/validator-tools.service';
import { DxSubcomponente } from './../../../models/dx';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-diagnostico-table-subcomponentes',
  templateUrl: './diagnostico-table-subcomponentes.component.html',
  styleUrls: ['./diagnostico-table-subcomponentes.component.css']
})
export class DiagnosticoTableSubcomponentesComponent implements OnInit {
  public mostrarDiv: boolean = false; //provicional JLRU
  @Output() send_logs = new EventEmitter();
  @Input() data: any;

  constructor(private usersrv: UserService, private vt: ValidatorToolsService) { }

  ngOnInit(): void {
  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }
  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  existSubcomponentes(dxs: UntypedFormArray): boolean{
    let dxList: any[] =  dxs.controls;
    return dxList.some((dx)=>{
      return this.hasSubcomponentes(dx);
    })
  }

  hasSubcomponentes(dx: UntypedFormArray): boolean{
    let subcomponentes: any[] =  dx.get('LstDiagnostico_SubComponente').value;
    return subcomponentes.length>0;
  }

  getSubcomponentes(dx: UntypedFormArray): UntypedFormArray{
    return dx.get('LstDiagnostico_SubComponente') as UntypedFormArray;
  }

  perSubcomponentes(): boolean{
    return this.usersrv.hasPermission(eModulo.SUBCOMPONENTE);
  }

  changeSubcomponente(dx: UntypedFormArray){
    let dataForm: DxSubcomponente = (dx).value;
    let to_send = {
      id: dataForm.DiaSubComponente_Id,
      sDiaSubEje: dataForm.sDiaSubEje,
      sDiaSubResultado: dataForm.sDiaSubResultado,
      sDiaSubNoTicket: dataForm.sDiaSubNoTicket,
      sDiaSubPo: dataForm.sDiaSubPo,
      nDiaPrcUsuario_Id: this.usersrv.getUserId()
    }
    let send = {
      type: 'subcomponente',
      data: to_send
    }
    console.log('[DIAGNOSTICO-TABLE-SUBCOMPONENTES] CAMBIO PROCEDIMIENTO EJECUCION, RESULTADO, TICKET, PO',send);
    this.send_logs.emit(send);
  }

  onlyNumbers(p: UntypedFormGroup){
    if(!p.get('sDiaSubEje').touched){
      this.vt.subsForceNumeric(
        p.get('sDiaSubEje')
      );
      let val = p.get('sDiaSubEje').value;
      p.get('sDiaSubEje').setValue(val);
      p.get('sDiaSubEje').markAsTouched();
    }
  }

}
