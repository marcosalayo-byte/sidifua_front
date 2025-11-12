import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';

import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import { MedicamentoDto } from '../../../models/medicamento';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';

@Component({
  selector: 'app-medicamento-consultar',
  templateUrl: './medicamento-consultar.component.html',
  styleUrls: ['./medicamento-consultar.component.css']
})
export class MedicamentoConsultarComponent implements OnInit {

  sBuscar         = new UntypedFormControl('')
  page           = 1;
  pageSize       = 10;
  collectionSize = 0;

  lstMedicamento: MedicamentoDto[] = [];
  sMessage: string = 'No existe data cargada';

  constructor(private api: ApiService,  private toastr: ToastService ,private modal: NgbModal) { }

  ngOnInit(): void {
    this.filtrar();
  }

  filtrar(){
    let req = {
      "Medicamento_Id": 0,
      "sMedCodigoSISMED": "",
      "sMedNombre": "",
      "sMedPresentacion": "",
      "sMedConcentracion": "",
      "nMedEstado": -1,
      "sMedComodin": this.sBuscar.value==""? "":this.sBuscar.value, //this.sbuscar.value==""? "":this.sbuscar.value,
      "sortOrder": "Asc",
      "pageNumber": this.page,
      "pageSize": this.pageSize,
    };
    console.log(req);

    this.api.setLoader('filtro');
    this.api.query('Medicamento/ConsultarFiltroMedicamento',req).subscribe((d)=>{
      this.api.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content

        this.lstMedicamento = list;

        this.collectionSize = d.bodyResponse.totalElements;

        if(list.length==0){
          this.sMessage = 'No existe el medicamento ';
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


  confirmarEliminar(medicamento: MedicamentoDto){
    const modal = this.modal.open(ConfirmacionComponent);
    modal.componentInstance.description = `Seguro que desea eliminar el Medicamento ${medicamento.sMedNombre}?`;

    modal.result
    .then((confirm: boolean)=>{
      if(confirm){
        this.Eliminar(medicamento.Medicamento_Id);
      }
    })
  }

  Eliminar(Medicamento_Id: number){
    let req = {
      "Id": Medicamento_Id
    }

    this.api.query('Procedimiento/Eliminar', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        // this.lstMedicamento = this.lstMedicamento.filter((i)=>i.Medicamento_Id!==Medicamento_Id);
        this.lstMedicamento = this.lstMedicamento;
        this.toastr.success(result.Description);
      }else{
        this.toastr.fail(result.Status,result.Description);
      }
    })
  }



}



