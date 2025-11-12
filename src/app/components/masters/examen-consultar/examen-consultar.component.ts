import { Component } from '@angular/core';
import { FormControl, Validators  } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../../services/toast.service';
import { ApiService } from '../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import { ExamenDto } from '../../../models/examen';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';

@Component({
	selector: 'app-examen-consultar',
	templateUrl: './examen-consultar.component.html',
	styleUrls: ['./examen-consultar.component.css']
})

export class ExamenConsultarComponent {
	sBuscar = new FormControl('')
	page = 1;
	pageSize = 10;
	collectionSize = 0;

	lstExamenDto: ExamenDto[] = [];
	sMessage: string = 'No existe data cargada';

	constructor(private api: ApiService,  private toastr: ToastService ,private modal: NgbModal) { }

	ngOnInit(): void {
		this.filtrar();
	}
  
filtrar(){
let req = {      
  "Examen_Id": 0,
  "sExaCodigo": "",
  "sExaNombre": "",
  "sExaDescripcion": "",
  "nExaEstado": -1,
  "sExaComodin": this.sBuscar.value == "" ? "" : this.sBuscar.value,
  //"sortColumn": "sExaCodigo",  // <-- nombre de la columna para poder filtrar
  "sortOrder": "Asc",           // 
  "pageNumber": this.page,
  "pageSize": this.pageSize,
};

  
  this.api.setLoader('filtro');
  this.api.query('Examen/ConsultarFiltroExamen', req).subscribe((d) => {
    this.api.remLoader('filtro');
    let result = d.headerResponse.resultResponse;
    if(result.Status=='OK'){
      let list: any[] = d.bodyResponse.content;
      this.lstExamenDto = list;
		//console.log(this.lstExamenDto);
		//Ordernar front
			//this.OrdenarListado(list);
		//
      console.log(this.lstExamenDto);
      this.sBuscar.setValue("");

      this.collectionSize = d.bodyResponse.totalElements;

      if(list.length == 0){
        this.sMessage = 'No existe el examen';
      }
    } else {
      this.toastr.fail(result.Status, result.Description);
    }
  },
  (e) => {
    this.sMessage = 'Ocurrió un error al realizar la consulta';
    this.api.remLoader('filtro');
  });
}

	
	confirmarEliminar(examen: ExamenDto){
		const modal = this.modal.open(ConfirmacionComponent);
		modal.componentInstance.description = `Seguro que desea eliminar el exámen ${examen.Examen_Id} junto con todas sus dependencias?`;

		modal.result
		.then((confirm: boolean)=>{
			if(confirm){
				this.Eliminar(examen.Examen_Id);
			}
		})
	}
	

	Eliminar(Examen_Id: number){
		let req = {
			"Id": Examen_Id
		}
     
		this.api.query('Examen/Eliminar', req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				// this.lstMedicamento = this.lstMedicamento.filter((i)=>i.Medicamento_Id!==Medicamento_Id);
				this.lstExamenDto = this.lstExamenDto.filter((o)=>o.Examen_Id!==Examen_Id);
				
				this.toastr.success(result.Description);
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		})
	}
}
