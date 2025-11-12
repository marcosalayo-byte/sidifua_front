import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmaEntregaProductoComponent } from './../../../modals/diagnostico/confirma-entrega-producto/confirma-entrega-producto.component';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';

import { Observable } from 'rxjs';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-diagnostico-table-productos',
  templateUrl: './diagnostico-table-productos.component.html',
  styleUrls: ['./diagnostico-table-productos.component.css']
})
export class DiagnosticoTableProductosComponent implements OnInit {

  @Output() send_logs = new EventEmitter();
  @Input() data: any;

  nIdFua$    :number=0;

  constructor(private usersrv: UserService, private modal: NgbModal, private apiService: ApiService) { }

  ngOnInit(): void {
    this.obtenerIdFua().subscribe((valor) =>{ 
      this.nIdFua$=valor;
      console.log(this.nIdFua$,'this.nIdFua$ <-------------------------->');
    });
  }

  getData(): UntypedFormArray{
    return this.data as UntypedFormArray;
  }
  getDataV(fa: UntypedFormArray, key: string): any{
    return fa.get(key).value;
  }

  existProductos(dxs: UntypedFormArray): boolean{
    let dxList: any[] =  dxs.controls;
    return dxList.some((dx)=>{
      return this.hasProductos(dx);
    })
  }

  hasProductos(dx: UntypedFormArray): boolean{
    let productos: any[] =  dx.get('LstDiagnostico_Medicamento').value;
    return productos.length>0;
  }

  getProductos(dx: UntypedFormArray): UntypedFormArray{
    return dx.get('LstDiagnostico_Medicamento') as UntypedFormArray;
  }

  perProductos(): boolean{
    return this.usersrv.hasPermission(eModulo.FARMACIA);
  }

  entregar(form: UntypedFormGroup){
    console.log(form,'form ======================');

    let entregado_previo: number = +form.get('nDiaMedEntregado').value;
    form.valueChanges.subscribe((dataForm)=>{
      let entregado_ahora: number = dataForm.nDiaMedEntregado - entregado_previo;
      let entregado = {
        id: dataForm.DiaMedicamento_Id,
        nDiaMedEntregado: dataForm.nDiaMedEntregado,
        nDiaMedUsuario_Id: this.usersrv.getUserId()
      }
      console.log('[DIAGNOSTICO-TABLE-PRODUCTOS] CONFIRMAR ENTREGA',entregado);
      console.log('[DIAGNOSTICO-TABLE-PRODUCTOS] CONFIRMAR CON ENTREGADO AHORA',entregado_ahora);
      let send = {
        type: 'producto',
        data: entregado
      }
      this.send_logs.emit(send)
    })

    const modal = this.modal.open(ConfirmaEntregaProductoComponent)
    modal.componentInstance.dForm = form;

    /*modal
    .result.then((data)=>{
      console.log('[CONFIRMA ENTREGA PRODUCTO]');
    },
    (reason)=>{

    })*/
  }

  cantEdit(data: UntypedFormArray): boolean{
    return this.getDataV(data,'nDiaMedEntregado') >= this.getDataV(data,'nDiaMedPrescripcion');
  }

  // obtenerIdFua2():number{

  //   this.nIdFua$=this.apiService.isIdFuaObs;
  //   this.nIdFua$.subscribe((valor) => {
  //     console.log(valor,'boton '); 
  //   });
  //   return this.nIdFua$;
  // }
  obtenerIdFua(): Observable<number> {
    return this.apiService.isIdFuaObs;
  }

}
