import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmaEntregaDispositivoComponent } from './../../../modals/diagnostico/confirma-entrega-dispositivo/confirma-entrega-dispositivo.component';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';

@Component({
  selector: 'app-diagnostico-table-dispositivos',
  templateUrl: './diagnostico-table-dispositivos.component.html',
  styleUrls: ['./diagnostico-table-dispositivos.component.css']
})
export class DiagnosticoTableDispositivosComponent implements OnInit {

  @Output() send_logs = new EventEmitter();
  @Input() data: any;

  constructor(private usersrv: UserService, private modal: NgbModal) { }

  ngOnInit(): void {
  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }
  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  existDispositivos(dxs: UntypedFormArray): boolean{
    let dxList: any[] =  dxs.controls;
    return dxList.some((dx)=>{
      return this.hasDispositivos(dx);
    })
  }

  hasDispositivos(dx: UntypedFormArray): boolean{
    let dispositivos: any[] =  dx.get('LstDiagnostico_ProductoSanitario').value;
    return dispositivos.length>0;
  }

  getDispositivos(dx: UntypedFormArray): UntypedFormArray{
    return dx.get('LstDiagnostico_ProductoSanitario') as UntypedFormArray;
  }

  perDispositivos(): boolean{
    return this.usersrv.hasPermission(eModulo.PRODUCTO);
  }

  entregar(form: UntypedFormGroup){
    let entregado_previo: number = +form.get('nDiaProEntregado').value;
    form.valueChanges.subscribe((dataForm)=>{
      let entregado_ahora: number = dataForm.nDiaProEntregado - entregado_previo;
      let entregado = {
        id: dataForm.DiaProductoSanitario_Id,
        nDiaProEntregado: dataForm.nDiaProEntregado,
        nDiaProUsuario_Id: this.usersrv.getUserId()
      }
      console.log('[DIAGNOSTICO-TABLE-DISPOSITIVOS] CONFIRMAR ENTREGA',entregado);
      console.log('[DIAGNOSTICO-TABLE-DISPOSITIVOS] CONFIRMAR CON ENTREGADO AHORA',entregado_ahora);
      let send = {
        type: 'dispositivo',
        data: entregado
      }
      this.send_logs.emit(send)
    })

    const modal = this.modal.open(ConfirmaEntregaDispositivoComponent)
    modal.componentInstance.dForm = form;
  }

  cantEdit(data: UntypedFormArray): boolean{
    return this.getDataV(data,'nDiaProEntregado') >= this.getDataV(data,'nDiaProPrescripcion');
  }

}
