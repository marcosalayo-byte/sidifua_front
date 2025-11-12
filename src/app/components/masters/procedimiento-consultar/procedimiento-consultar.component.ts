import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';

import { eServiceStatus } from './../../../models/api-response';
import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';
import { ProcedimientoDto } from '../../../models/procedimiento';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';


@Component({
  selector: 'app-procedimiento-consultar',
  templateUrl: './procedimiento-consultar.component.html',
  styleUrls: ['./procedimiento-consultar.component.css']
})
export class ProcedimientoConsultarComponent implements OnInit {
  sMensaje: string = 'No existe data cargada';
  lstProcedimiento: ProcedimientoDto[] = [];

  search = new UntypedFormControl('', Validators.minLength(3))

  page = 1;
  pageSize = 10;
  collectionSize = 0;

  constructor(private api: ApiService,  private toastr: ToastService, private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }
  
  filtrar(){

      let req = {
        "Procedimiento_Id": 0,
        "sPrcCodigo":"",      
        "sPrcNombre":"",  
        "nPrcEstado": -1,
        "sPrcComodin": (this.search.value==""?"":this.search.value), 
        "sortOrder": "Asc",
        "pageNumber": this.page,
        "pageSize": this.pageSize,
      };
     
    
      this.api.setLoader('filtro');
      this.api.query('Procedimiento/ConsultarFiltroProcedimiento',req).subscribe((d)=>{
        this.api.remLoader('filtro');
        let result = d.headerResponse.resultResponse;
        if(result.Status=='OK'){
          let list: any[] = d.bodyResponse.content

          this.lstProcedimiento = list;
          
          this.collectionSize = d.bodyResponse.totalElements;

          console.log('ver lstProcedimiento',this.lstProcedimiento);
          if(list.length==0){
            this.sMensaje = 'No existen datos del procedimiento';
          }
        }else{
          this.toastr.fail(result.Status,result.Description);
        }
      },
      (e)=>{
        this.sMensaje = 'Ocurrio un error al realizar la consulta';
        this.api.remLoader('filtro');
      })
    }

    confirmarEliminar(procedimiento: ProcedimientoDto){
      const modal = this.modal.open(ConfirmacionComponent);
      modal.componentInstance.description = `¿Seguro que desea eliminar el Procedimiento ${procedimiento.Procedimiento_Id}?`;
  
      modal.result
      .then((confirm: boolean)=>{
        if(confirm){
          this.Eliminar(procedimiento.Procedimiento_Id);
        }
      })
    }
  
    Eliminar(Procedimiento_Id: number){
      let req = {
        "Id": Procedimiento_Id
      }
       
      this.api.query('Procedimiento/Eliminar', req).subscribe((d)=>{
        let result = d.headerResponse.resultResponse;
        if(result.Status==eServiceStatus.OK){
          
          this.lstProcedimiento = this.lstProcedimiento.filter((o)=>o.Procedimiento_Id!==Procedimiento_Id);
          this.toastr.success(result.Description);
        }else{
          this.toastr.fail(result.Status,result.Description);
        }
      })
    }
  





  
}




/*
import { Component, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { eServiceStatus } from './../../../models/api-response';

import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';

@Component({
  selector: 'app-procedimiento-consultar',
  templateUrl: './procedimiento-consultar.component.html',
  styleUrls: ['./procedimiento-consultar.component.css']
})
export class ProcedimientoConsultarComponent implements OnInit {
  sMensaje: string = 'No existe data cargada';
  lstProcedimiento: any[] = [];

  search = new FormControl('', Validators.minLength(3))

  page = 1;
  pageSize = 10;
  collectionSize = 0;

  constructor(private api: ApiService,  private toastr: ToastService) { }

  ngOnInit(): void {
    this.filtrar();
  }
  
  filtrar(){

      let req = {
        "Procedimiento_Id": 0,
        "sPrcCodigo":"",      
        "sPrcNombre":"",  
        "nPrcEstado": -1,
        "sPrcComodin": (this.search.value==""?"":this.search.value), 
        "sortOrder": "Asc",
        "pageNumber": this.page,
        "pageSize": this.pageSize,
      };
      console.log(req);
    
      this.api.setLoader('filtro');
      this.api.query('Procedimiento/ConsultarFiltroProcedimiento',req).subscribe((d)=>{
        this.api.remLoader('filtro');
        let result = d.headerResponse.resultResponse;
        if(result.Status=='OK'){
          let list: any[] = d.bodyResponse.content

          this.lstProcedimiento = list;

          this.collectionSize = d.bodyResponse.totalElements;

          console.log('ver lista',this.lstProcedimiento);
          if(list.length==0){
            this.sMensaje = 'No existen datos del procedimiento';
          }
        }else{
          this.toastr.fail(result.Status,result.Description);
        }
      },
      (e)=>{
        this.sMensaje = 'Ocurrio un error al realizar la consulta';
        this.api.remLoader('filtro');
      })
    }






  
}
*/