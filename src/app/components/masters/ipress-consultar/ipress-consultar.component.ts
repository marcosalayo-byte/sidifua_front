import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { IpressDto } from '../../../models/ipress';

import { eServiceStatus } from './../../../models/api-response';
import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';

@Component({
  selector: 'app-ipress-consultar',
  templateUrl: './ipress-consultar.component.html',
  styleUrls: ['./ipress-consultar.component.css']
})
export class IpressConsultarComponent implements OnInit {
  sMensaje: string = 'No existe data cargada';
  lstIpress: IpressDto[] = [];

  sBuscar = new UntypedFormControl('', Validators.minLength(3))

  page = 1;
  pageSize = 10;
  collectionSize = 0;

  constructor(private apiService: ApiService,  private toastr: ToastService, private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }

   /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/

  filtrar(){

    let req = {    
   
      "Ipress_Id": 0,
      "sIprCodigo": "",
      "sIprNombre": "",
      "sIprDisa": "",
      "sIprCodigoSis": "",
      "sIprUbigeo_Id": "",
      "nIprCategoria": 0,
      "sIprEjecutora": "",
      "nIprEstadoIpress": 0,
      "sIprclas": "",
      "nIprEstado": -1,
      "sIprComodin": (this.sBuscar.value==""?"":this.sBuscar.value), 

      "sortOrder": "Asc",
      "pageNumber": this.page,
      "pageSize": this.pageSize,   
    };
   
  
    this.apiService.query('Ipress/ConsultarFiltroPrestacion',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstIpress = list;
        
        this.collectionSize = d.bodyResponse.totalElements;

        if(list.length==0){
          this.sMensaje = 'No existen datos de la prestacion';
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })
  }

  confirmarEliminar(ipress: IpressDto){
    const modal = this.modal.open(ConfirmacionComponent);
    modal.componentInstance.description = `¿Seguro que desea eliminar el ipress ${ipress.Ipress_Id}?`;

    modal.result
    .then((confirm: boolean)=>{
      if(confirm){
        this.Eliminar(ipress.Ipress_Id);
      }
    })
  }

  Eliminar(Ipress_Id: number){
    let req = {
      "Id": Ipress_Id
    }
     
    this.apiService.query('Ipress/Eliminar', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        
        this.lstIpress = this.lstIpress.filter((o)=>o.Ipress_Id!==Ipress_Id);
        this.toastr.success(result.Description);
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    })
  }
}
