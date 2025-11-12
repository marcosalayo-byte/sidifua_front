import { Component } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ApiService } from './../../../services/api.service';
import { NgbCalendar, NgbDate, NgbModal, } from '@ng-bootstrap/ng-bootstrap';
import { IpressDTO } from '../../../models/ipress-dto';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { ToastService } from './../../../services/toast.service';

@Component({
  selector: 'app-atenciones-detallado',
  templateUrl: './atenciones-detallado.component.html',
  styleUrls: ['./atenciones-detallado.component.css']
})
export class AtencionesDetalladoComponent { 
  
  dFechaIni = new UntypedFormControl('');
  dFechaFin = new UntypedFormControl('');	
  frmReporte: UntypedFormGroup;
  lstIpress: IpressDTO[];
  
  reporteListMessage: string = 'No existe data cargada';	
  reporteList: any[] = [];
  
  constructor(private api: ApiService, private dt: NgbCalendar, private toastr: ToastService){
    this.dFechaIni = new UntypedFormControl(new Date().toISOString().split('T')[0]);
    this.dFechaFin = new UntypedFormControl(new Date().toISOString().substring(0, 10));
    
    this.frmReporte = new UntypedFormGroup({
      Ipress: new UntypedFormControl(-1)
    });
  }
	ngOnInit(): void {
		this.ListarIpress();
	}
	
	generarReporte(){
		console.log('INGRESANDO AL REPORTE');
		let req = {
			"FechaInicio": this.dFechaIni.value,
			"FechaFin": this.dFechaFin.value,
			"Ipress": Number(this.frmReporte.get('Ipress').value)
		};
		
		console.log(req);
		console.log('this.frmReporte.get(Ipress)', this.frmReporte.get('Ipress').value);
		
		this.api.setLoader('reporte');
		this.api.query('Reporte/AtencionesDetallados', req).subscribe((d) => {
			this.api.remLoader('reporte');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse;
				
				console.log(result.Status);
				//this.fuaDiaList = list;
				this.reporteList = Array.isArray(list) ? list : [];
				
				//this.collectionSize = d.bodyResponse.totalElements;
				
				if(list.length ==  0){
					this.reporteListMessage = `No existen datos de FUA entre las fechas`;
					this.toastr.warning(this.reporteListMessage);
				}			
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e) => {
			this.reporteListMessage = 'Ocurrió un error al realizar la consulta';
		});
	}
	
	ListarIpress(){
		let req = {
		  "Estado": 1,
		};
		
		this.api.query('Ipress/GetDataSelect',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse;
	  
				this.lstIpress = list;
				//this.collectionSize = d.bodyResponse.totalElements;
			
				if(list.length==0){
					this.reporteListMessage = 'No existen ';
				}
			}else{
			}
		},
		(e)=>{
			this.reporteListMessage = 'Ocurrio un error al realizar la consulta';
		})  
	}
}
