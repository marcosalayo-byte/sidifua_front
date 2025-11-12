import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';

import { eServiceStatus } from './../../../models/api-response';
import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';
import { PrestacionDto } from '../../../models/prestacion';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';

@Component({
  selector: 'app-prestacion-consultar',
  templateUrl: './prestacion-consultar.component.html',
  styleUrls: ['./prestacion-consultar.component.css']
})
export class PrestacionConsultarComponent implements OnInit {
  sMensaje: string = 'No existe data cargada';
  lstPrestacion: PrestacionDto[] = [];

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
      "Prestacion_Id": 0,
      "sPreCodigo": "",
      "sPreDescripcion": "",
      "nPreEstado": -1,
      "sPreComodin": (this.sBuscar.value==""?"":this.sBuscar.value), 
      "sortOrder": "Asc",
      "pageNumber": this.page,
      "pageSize": this.pageSize,   
    };
   
  
    this.apiService.setLoader('filtro');
    this.apiService.query('Prestacion/ConsultarFiltroPrestacion',req).subscribe((d)=>{
      // this.apiService.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstPrestacion = list;
        
        this.collectionSize = d.bodyResponse.totalElements;

        console.log('ver lstPrestacion',this.lstPrestacion);
        if(list.length==0){
          this.sMensaje = 'No existen datos de la prestacion';
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
      // this.apiService.remLoader('filtro');
    })
  }

  confirmarEliminar(prestacion: PrestacionDto){
    const modal = this.modal.open(ConfirmacionComponent);
    modal.componentInstance.description = `¿Seguro que desea eliminar la prestacion ${prestacion.Prestacion_Id}?`;

    modal.result
    .then((confirm: boolean)=>{
      if(confirm){
        this.Eliminar(prestacion.Prestacion_Id);
      }
    })
  }

  Eliminar(Prestacion_Id: number){
    let req = {
      "Id": Prestacion_Id
    }
     
    this.apiService.query('prestacion/Eliminar', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        
        this.lstPrestacion = this.lstPrestacion.filter((o)=>o.Prestacion_Id!==Prestacion_Id);
        this.toastr.success(result.Description);
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    })
  }

}
