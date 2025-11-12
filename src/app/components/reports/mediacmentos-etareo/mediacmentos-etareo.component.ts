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
  selector: 'app-mediacmentos-etareo',
  templateUrl: './mediacmentos-etareo.component.html',
  styleUrls: ['./mediacmentos-etareo.component.css']
})

export class MediacmentosEtareoComponent {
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
		
		this.api.setLoader('reporte-medicamentos');
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.query('Reporte/MedicamentosPorGrupoEtareo', req).subscribe((d) => {
			this.api.remLoader('reporte-medicamentos');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				
				let list: any[] = d.bodyResponse;
				
				console.log(result.Status);
				console.log(d.bodyResponse);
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

	saveAs(data, 'Reporte_MedicamentosEtareos.xlsx');
	}

	exportarPDF() {
  const contenidoHTML: any = document.querySelector('.table'); 

  const opciones = {
    margin:       [20, 10, 10, 10],
    filename:     'Reporte_MedicamentosEtareos.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' },
    pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
  };

  // Crear contenedor con título
  const contenedorConTitulo = document.createElement('div');
  const titulo = document.createElement('h2');
  titulo.innerHTML = 'Reporte de medicamentos entregados por grupo etareo';
  titulo.style.textAlign = 'center';
  titulo.style.marginBottom = '20px';
  
  contenedorConTitulo.appendChild(titulo);
  contenedorConTitulo.appendChild(contenidoHTML.cloneNode(true));

  // Generar el PDF
  html2pdf().from(contenedorConTitulo).set(opciones).save();
}





}