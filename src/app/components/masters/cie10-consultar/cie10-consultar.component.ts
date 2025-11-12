import { Component, OnInit } from '@angular/core';

import { UntypedFormControl, Validators } from '@angular/forms';
import { eServiceStatus } from './../../../models/api-response';
import { ApiService } from   './../../../services/api.service';
import { ToastService } from './../../../services/toast.service';
import { UserService } from './../../../services/user.service';
import { Cie10DTO } from './../../../models/cie10-dto';
import { NgbCalendar, NgbDate, NgbModal, } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';


@Component({
  selector: 'app-cie10-consultar',
  templateUrl: './cie10-consultar.component.html',
  styleUrls: ['./cie10-consultar.component.css']
})
export class Cie10ConsultarComponent implements OnInit {
  sMensaje: string = 'No existe data cargada';
  sBuscar = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  lstCie10: any[] = [];

  page = 1;
  pageSize = 10;
  collectionSize = 0;



  //  constructor(private api: ApiService) { }
  constructor(private api: ApiService, private toastr: ToastService, private usersrv: UserService,private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }

  filtrar(){
    console.log(this.sBuscar.value);
/**/ 
    let req = {
      "Cie10_id": 0,
      "sCieCodigo":"",
      "sCieDescripcion":"",
      "sCieComodin" : this.sBuscar.value==""?'cie':this.sBuscar.value, 
       
      "Estado": -1,
      "filter": "",
      "filterValue": "",
      "sortOrder": "",
      "pageNumber": this.page-1,
      "pageSize": this.pageSize,
    };
    console.log(req);

    this.api.setLoader('filtro');
    this.api.query('CIE10/ConsultarFiltroCIE',req).subscribe((d)=>{
      this.api.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstCie10 = list;

        this.collectionSize = d.bodyResponse.totalElements;

        console.log('ver lista',this.lstCie10);
        if(list.length==0){
          this.sMensaje = 'No existen ';
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
      this.api.remLoader('filtro');
    })
/**/

  }
  
  confirmarEliminar(cie10: Cie10DTO){
      const modal = this.modal.open(ConfirmacionComponent);
      modal.componentInstance.description = `Seguro que desea eliminar la CIE10 ${cie10.sCieCodigo}?`;

      modal.result
      .then((confirm: boolean)=>{
        if(confirm){
          // console.log('id',cie10.Cie10_Id);
          this.EliminarCie10(cie10.Cie10_Id);
        }
      })
  }
    
  EliminarCie10(Cie10_Id: number){
    let req = {
      "Id": Cie10_Id
    }

    this.api.query('CIE10/EliminarCie', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        this.lstCie10 = this.lstCie10.filter((i)=>i.Cie10_Id!==Cie10_Id);
        this.toastr.success(result.Description);
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    })
  }
  /*
  ===============================================================================
     Metodos
  ===============================================================================*/
  /*
  buscar(){
    console.log(  this.search.value);
   
    this.api.setLoader('buscar');
    this.api.query('CIE10/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
       this.api.remLoader('buscar');
      if(d.headerResponse.resultResponse.Status=eServiceStatus.OK){
        let lista: any[] = d.bodyResponse;
        if(lista.length==0){
          // this.textEmpty = `No hay resultados para ${this.search.value}`;
        }
        
         this.filterList = lista;
         console.log(lista);
  
      }
    },
    (e)=>{
      this.api.remLoader('buscar');
    })
  }
  */
//--------------------------
  //Buscar con paginacion
//--------------------------
/*
page = 1;
pageSize = 10;
collectionSize = 0;
cieListMessage: string = 'No existe data cargada';

buscar(){
  let req = {
    // "Ipress_Id": +this.dataList.getCurrentIpress(),
    // "Fua_Id": -1,
    "search": this.search.value,
    "filter": "",
    "filterValue": "",
    "sortOrder": "",
    "pageNumber": this.page-1,
    "pageSize": this.pageSize//,
    // "Estado": (!this.mostrarAnulados.value)?1:-1
  };
  console.log(req);
    this.filterList = [];
    // this.api.setLoader('filtro');
    this.api.query('CIE10/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
      // this.api.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content
        this.filterList = list;
        this.collectionSize = d.bodyResponse.totalElements;
        if(list.length==0){
          this.cieListMessage = `No existen datos de cie entre las fechas`;
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.cieListMessage = 'Ocurrio un error al realizar la consulta';
      this.api.remLoader('filtro');
    })
}
 */


}
