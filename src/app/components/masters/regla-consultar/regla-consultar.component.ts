import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { ReglaDto } from '../../../models/reglaDto';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';
import { eServiceStatus } from './../../../models/api-response';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';

@Component({
  selector: 'app-regla-consultar',
  templateUrl: './regla-consultar.component.html',
  styleUrls: ['./regla-consultar.component.css']
})
export class ReglaConsultarComponent implements OnInit {

  sBuscar         = new UntypedFormControl('');
  page           = 1;
  pageSize       = 10;
  collectionSize = 0;

  lstRegla: ReglaDto[] = [];

  sMessage: string = 'No existe data cargada';
  constructor(private api: ApiService,  private toastr: ToastService, private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }


  filtrar(){
    let req = { 
      "Regla_Id": 0,
      "sRegCategoria": "",
      "sRegCodigo": "",
      "sRegDenominacion": "",
      "sRegTipo": "",
      "nRegEstado": -1,
      "sRegComodin": this.sBuscar.value==""? "":this.sBuscar.value,
      "sortOrder": "Asc",
      "pageNumber": this.page,
      "pageSize": this.pageSize, 
    };
    console.log(req);

    this.api.setLoader('filtro');
    this.api.query('ReglaConsistencia/ConsultarFiltroRegla',req).subscribe((d)=>{
      this.api.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstRegla = list;
        console.log(this.lstRegla ,'this.lstRegla ');

        this.collectionSize = d.bodyResponse.totalElements;

        if(list.length==0){
          this.sMessage = 'No existe la regla de consistecia ';
        }
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMessage = 'Ocurrio un error al realizar la consulta';
      this.api.remLoader('filtro');
    })
  }

  confirmarEliminar(regla: ReglaDto){
    const modal = this.modal.open(ConfirmacionComponent);
    modal.componentInstance.description = `Seguro que desea eliminar la regla ${regla.Regla_Id}?`;

    modal.result
    .then((confirm: boolean)=>{
      if(confirm){
        this.Eliminar(regla.Regla_Id);
      }
    })
  }

  Eliminar(Regla_Id: number){
    let req = {
      "Id": Regla_Id
    }
     
    this.api.query('ReglaConsistencia/Eliminar', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
         this.lstRegla = this.lstRegla.filter((i)=>i.Regla_Id!==Regla_Id);
        // this.lstRegla = this.lstRegla;
        this.toastr.success(result.Description);
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    })
  }

}
