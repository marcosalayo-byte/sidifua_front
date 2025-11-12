import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { IpressDTO } from '../../../models/ipress-dto';
import { ErrorFUALDTO, ErrorPaqueteDTO, TramaEnvioDTO } from '../../../models/trama';
import { ApiService } from '../../../services/api.service';
import { ToastService } from './../../../services/toast.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { ErrorPaqueteComponent } from '../../../modals/audit/error-paquete/error-paquete.component';
import { ErrorFuaComponent } from '../../../modals/audit/error-fua/error-fua.component';
import { DetallePaqueteComponent } from '../../../modals/audit/detalle-paquete/detalle-paquete.component';
import { EstadoProcesoComponent } from '../../../modals/audit/estado-proceso/estado-proceso.component';

@Component({
	selector: 'app-sis-enviar',
  	templateUrl: './sis-enviar.component.html',
  	styleUrls: ['./sis-enviar.component.css']  	
})

export class SisEnviarComponent implements OnInit{
  frmTrama: UntypedFormGroup;
  FerchaActual = new Date();
  sBusqueda = new UntypedFormControl('');
  tramaEnvioListMessage: string = 'No existe data cargada';  
  filterTramaEnvio = '';  
  tramaEnvioList: TramaEnvioDTO[] = [];
  errorPaqueteList: ErrorPaqueteDTO[] = [];
  errorFUAList: ErrorFUALDTO[] = []; 
  sBuscar: string = '';
  page = 1;
  pageSize = 10;
  collectionSize = 0;
  sMensaje: string = 'No existe data cargada';
  lstIpress: IpressDTO[];

  constructor(private apiService: ApiService, 
            private formBuilder: UntypedFormBuilder,
			private modal: NgbModal,
			private modalConfig: NgbModalConfig,
            private toastr: ToastService){

    this.frmTrama = this.formBuilder.group({
      	FechaEnvio: new UntypedFormControl(this.FerchaActual.toISOString().substring(0,10)),
      	sEstadoEnvio: new UntypedFormControl(-1),
		Ipress_Id: new UntypedFormControl(-1),
		sBusqueda: new UntypedFormControl(''),		
    })
    
    this.ListarIpress();
	
	this.modalConfig.backdrop = 'static';
	this.modalConfig.keyboard = false;
  }


  ngOnInit(): void {
		this.buscarTrama();
	}

  onChange() {
		this.buscarTrama();
	}
	
	buscarTrama(){
    	const FechaEnvio = this.frmTrama.get('FechaEnvio').value;
		const nEstadoEnvio = this.frmTrama.get('sEstadoEnvio').value;
		const nIpress_Id = this.frmTrama.get('Ipress_Id').value;
		const sFuaComodin = this.frmTrama.get('sBusqueda').value;
		
		console.log('Fecha', FechaEnvio);
		console.log('Aceptacion',nEstadoEnvio);
		console.log('Ipress_Id',nIpress_Id);
		
		let req = {
			"Ipress_Id": parseInt(nIpress_Id),			
			"dFecha": FechaEnvio,			
			"EstadoEnvio": parseInt(nEstadoEnvio),
      		"sFuaComodin": sFuaComodin,
      		"filter": "",
			"filterValue": "",
			"sortOrder": "",
			"pageNumber": this.page-1,
			"pageSize": this.pageSize,						
		};

		console.log("Req", req);

		this.tramaEnvioList = [];
		this.apiService.setLoader('filtro');
		this.apiService.query('Trama/ConsultarPaquetes',req).subscribe((d)=>{
			this.apiService.remLoader('filtro');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse.content;

				console.log("d.bodyResponse", d.bodyResponse);

				this.tramaEnvioList = list;								
        		this.collectionSize = d.bodyResponse.totalElements;
				console.log("tramaEnvioList: ", this.tramaEnvioList);
				if(list.length==0){
					this.sMensaje = `No existen datos de FUA entre las fechas`;
				}				
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})
	}

  	ListarIpress(){
		let req = {
			"Estado": 1,
		};
		
		this.apiService.query('Ipress/GetDataSelect',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			
			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse;
				
				this.lstIpress = list;
				this.collectionSize = d.bodyResponse.totalElements;
				
				if(list.length==0){
					this.sMensaje = 'No existen ';
				}
			}else{
			}
		},
		(e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})
	}

	verErrorPaquete(idTramaEnvio: number){
		const modal = this.modal.open(ErrorPaqueteComponent, {size: 'xl'});
		modal.componentInstance.IdTramaEnvio = idTramaEnvio;
					
	}

	verErrorFUA(idTramaEnvio: number){
		const modal = this.modal.open(ErrorFuaComponent, {size: 'xl'});
		modal.componentInstance.IdTramaEnvio = idTramaEnvio;
	}

	verDetalle(idTramaEnvio: number){
		const modal = this.modal.open(DetallePaqueteComponent, {size: 'xl'});
		modal.componentInstance.IdTramaEnvio = idTramaEnvio;
	}

	verEstadoProceso(nombreTrama: string){
		const modal = this.modal.open(EstadoProcesoComponent, {size: 'xl'});
		modal.componentInstance.nombreTrama = nombreTrama;
	}
}
