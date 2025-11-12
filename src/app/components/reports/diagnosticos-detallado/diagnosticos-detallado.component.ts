import { Component } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ApiService } from './../../../services/api.service';
import { NgbCalendar, NgbDate, NgbModal, } from '@ng-bootstrap/ng-bootstrap';
import { IpressDTO } from '../../../models/ipress-dto';
import { FormControl, UntypedFormGroup } from '@angular/forms';
import { ToastService } from './../../../services/toast.service';
import * as html2pdf from 'html2pdf.js';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-diagnosticos-detallado',
  templateUrl: './diagnosticos-detallado.component.html',
  styleUrls: ['./diagnosticos-detallado.component.css']
})

export class DiagnosticosDetalladoComponent {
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
		
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.setLoader('reporte-insumos');
		this.api.query('Reporte/DiagnosticosDetallados', req).subscribe((d) => {
			this.api.remLoader('reporte-insumos');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				let list: any[] = d.bodyResponse;
				
				this.reporteList = Array.isArray(list) ? list : [];
				
				console.log(this.reporteList);
				
				if(list.length ==  0){
					this.reporteListMessage = `No existen datos de FUA entre las fechas`;
					this.toastr.warning(this.reporteListMessage );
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
	
	exportarExcel() {
			// Seleccionamos la tabla
			const contenidoHTML: any = document.querySelector('.table');
			const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(contenidoHTML);
		
			// Creamos el libro y añadimos la hoja
			const wb: XLSX.WorkBook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, 'Reporte');
		
			// Generamos el archivo Excel
			const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
			const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
		
			saveAs(data, 'Reporte_DiagnósticosDetallados.xlsx');
	}

	exportarCSV() {
		const contenidoHTML: any = document.querySelector('.table');
		const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(contenidoHTML);
		
		const csvData = XLSX.utils.sheet_to_csv(ws);
		const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
		
		saveAs(blob, 'Reporte_DiagnósticosDetallados.csv');
	}
}