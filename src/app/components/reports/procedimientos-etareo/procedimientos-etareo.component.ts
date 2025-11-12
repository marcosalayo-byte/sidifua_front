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
  selector: 'app-procedimientos-etareo',
  templateUrl: './procedimientos-etareo.component.html',
  styleUrls: ['./procedimientos-etareo.component.css']
})

export class ProcedimientosEtareoComponent {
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
		
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.query('Reporte/ProcedimientosPorGrupoEtareo', req).subscribe((d) => {
			this.api.remLoader('reporte');
			
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				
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
				Swal.close();
				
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

	saveAs(data, 'Reporte_ProcedimientosEtareos.xlsx');
	}

	exportarPDF() {
		// obtenemos el contenido de la tabla que quieres exportar
		const contenidoHTML: any = document.querySelector('.table'); 
		
		const opciones = {
			margin:       10,
			filename:     'Reporte_ProcedimientosEtareos.pdf',
			image:        { type: 'jpeg', quality: 0.98 },
			html2canvas:  { scale: 2 },
			jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' },
			pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
		};
		html2pdf().from(contenidoHTML).set(opciones).save();
	}
}