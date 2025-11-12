import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ApiService } from './../../../services/api.service';
import { ToastService } from './../../../services/toast.service';
import * as html2pdf from 'html2pdf.js';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-fua-profesionales',
  templateUrl: './fua-profesionales.component.html',
  styleUrls: ['./fua-profesionales.component.css']
})

export class FuaProfesionalesComponent {
	fuaDiaList: any[] = [];
	fuaMesList: any[] = [];
	fuaListMessage: string = '';
	
	readonly RESUMEN_POR_ANIO = 1;
	readonly RESUMEN_POR_MES = 2;
	
	page = 1;
	pageSize = 10;
	collectionSize = 0;
	resumenPor = new FormControl(1); // 1 = Mes, 2 = Día
	
	anio = new FormControl('');
	mes = new FormControl('');
			
	meses = [
				{ value: 1, label: 'Enero' },
				{ value: 2, label: 'Febrero' },
				{ value: 3, label: 'Marzo' },
				{ value: 4, label: 'Abril' },
				{ value: 5, label: 'Mayo' },
				{ value: 6, label: 'Junio' },
				{ value: 7, label: 'Julio' },
				{ value: 8, label: 'Agosto' },
				{ value: 9, label: 'Septiembre' },
				{ value: 10, label: 'Octubre' },
				{ value: 11, label: 'Noviembre' },
				{ value: 12, label: 'Diciembre' }
			];
			
	anios = Array.from({length: 5}, (_, i) => {
		const year = new Date().getFullYear() - i;
		return {
			value: year,
			viewValue: year.toString()
		};
	});
	
	reporteData: any[] = [];
	columnas: string[] = [];

	constructor(private api: ApiService, private toastr: ToastService) {}

	ngOnInit() {
		this.resumenPor.valueChanges.subscribe(val => {
		console.log('resumenPor:', val, typeof val);
		});
	}

	filtrar() {
		let req = {
			"filter": "",
			"filterValue": "",
			"sortOrder": "",
			"pageNumber": this.page-1,
			"pageSize": this.pageSize,
		};
		
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.query('Reporte/FuaPorProfesionales',req).subscribe((d)=>{
			this.api.remLoader('filtro');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				let list: any[] = d.bodyResponse.content
				
				this.collectionSize = d.bodyResponse.totalElements;
				if(list.length==0){
					//this.fuaListMessage = `No existen datos de FUA entre las fechas`;
				}
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			//this.fuaListMessage = 'Ocurrio un error al realizar la consulta';
		})
	}
	
	getListaAnios(): number[] {
		const actual = new Date().getFullYear();
		return Array.from({length: 5}, (_, i) => actual - i);
	}
	
	generarReporte() {
		const resumenValor = this.resumenPor.value; // FormControl

		console.log('resumenValor', resumenValor);
		console.log('resumenValor === this.RESUMEN_POR_ANIO', resumenValor === this.RESUMEN_POR_ANIO);
		
		this.fuaDiaList = [];
		this.fuaMesList = [];
		
		if (resumenValor === this.RESUMEN_POR_MES) {
			this.generarReportePorMes();
		} else if (resumenValor === this.RESUMEN_POR_ANIO) {
			this.generarReportePorAnio();
		}
	}
	
	generarReportePorAnio(){
		const año = Number(this.anio.value);
		
		let req = {
			"Año": año		
		};
		
		this.api.setLoader('reporte-anio');				
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.query('Reporte/ResumenFUAPorMes', req).subscribe((d) => {
			this.api.remLoader('reporte-anio');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				
				let list: any[] = d.bodyResponse;
				
				//this.fuaDiaList = list;
				this.fuaDiaList = Array.isArray(list) ? list : [];
				console.log('this.fuaDiaList', this.fuaMesList);
				//console.log('this.fuaDiaList.length', this.fuaDiaList.length);
				
				this.collectionSize = d.bodyResponse.totalElements;
				console.log('d')
				console.log(d);
				console.log('d.bodyResponse.content');
				console.log(d.bodyResponse.content);
				console.log(this.collectionSize);
				if(list.length ==  0){
					this.fuaListMessage = `No existen datos de FUA entre las fechas`;
					this.toastr.warning(this.fuaListMessage);
				}			
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e) => {
			this.fuaListMessage = 'Ocurrió un error al realizar la consulta';
		});
	}
	
	generarReportePorMes(){
		const año = Number(this.anio.value);
		const mes = Number(this.mes.value);	
		
		let req = {
			"Año": año,
			"Mes": mes		
		};
		
		this.api.setLoader('reporte-dia');
		Swal.fire({
			allowOutsideClick:true,
			// title: 'Espere porfavor...!',
			text: 'Espere porfavor...',
			// icon: 'info'     
		})
		Swal.showLoading();
		
		this.api.query('Reporte/ResumenFUAPorDia', req).subscribe((d) => {
			this.api.remLoader('reporte-dia');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				Swal.close();
				
				let list: any[] = d.bodyResponse;
				
				//this.fuaDiaList = list;
				this.fuaDiaList = Array.isArray(list) ? list : [];
				console.log('this.fuaDiaList', this.fuaDiaList);
				//console.log('this.fuaDiaList.length', this.fuaDiaList.length);
				
				this.collectionSize = d.bodyResponse.totalElements;
				console.log('d')
				console.log(d);
				console.log('d.bodyResponse.content');
				console.log(d.bodyResponse.content);
				console.log(this.collectionSize);
				if(list.length ==  0){
					this.fuaListMessage = `No existen datos de FUA entre las fechas`;
				}			
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e) => {
			this.fuaListMessage = 'Ocurrió un error al realizar la consulta';
		});
	}

// exportarExcel() {
//   const workbook = XLSX.utils.book_new();
//   const resumenValor = this.resumenPor.value;

//   const titulo =
//     resumenValor === this.RESUMEN_POR_ANIO
//       ? `Reporte FUA por Profesionales - Año ${this.anio.value}`
//       : `Reporte FUA por Profesionales - ${this.meses.find(m => m.value == Number(this.mes.value))?.label} ${this.anio.value}`;

//   /** =======================
//    *  
//    *  ======================= */
//   const data: any[] = [];

//   // Agregar título
//   data.push([titulo]);
//   data.push([]); // Fila vacía

//   // Encabezados fijos
//   const encabezados = [
//     'DNI',
//     'Profesional',
//     'Especialidad',
//     'Establecimiento',
//     'Total Revisadas',
//     'Total Observadas',
//     'Total No Revisadas',
//     'Total General'
//   ];

//   // Agregamos encabezados dinámicos en caso si hay dias
//   const diasColumnas = this.getDiaColumnas();
//   const encabezadosFinal = [...encabezados, ...diasColumnas.map(d => `Día ${d}`)];
//   data.push(encabezadosFinal);

//   // Agregar datos fila por fila
//   this.fuaDiaList.forEach(item => {
//     const fila = [
//       item.NroDNI,
//       item.Profesional,
//       item.Especialidad,
//       item.EstablecimientoSalud,
//       item.TotalFUASRevisadasPorMedicoAuditor,
//       item.TotalFUASObservadas,
//       item.TotalFUASNoRevisadas,
//       item.TotalGeneralFUAS,
//       ...(item.Dias || []) // los días dinámicos
//     ];
//     data.push(fila);
//   });

//   const worksheet = XLSX.utils.aoa_to_sheet(data);

//   // 🔹 Ajustar ancho de columnas automáticamente
//   const colWidths = encabezadosFinal.map((h, i) => ({
//     wch: Math.max(
//       h.length,
//       ...this.fuaDiaList.map(r => String((i < 8 ? Object.values(r)[i] : (r.Dias?.[i - 8] || ''))).length)
//     ) + 2
//   }));
//   worksheet['!cols'] = colWidths;

//   // 🔹 Estilo: título
//   worksheet['A1'].s = {
//     font: { bold: true, sz: 14 },
//     alignment: { horizontal: 'center' }
//   };

//   // 🔹 Estilo: encabezados en negrita
//   encabezadosFinal.forEach((_, idx) => {
//     const cellRef = XLSX.utils.encode_cell({ r: 2, c: idx }); // fila 3
//     if (worksheet[cellRef]) {
//       worksheet[cellRef].s = { font: { bold: true }, alignment: { horizontal: 'center' } };
//     }
//   });

//   // Añadir hoja al libro
//   XLSX.utils.book_append_sheet(workbook, worksheet, 'Reporte');

//   /** =======================
//    *  Exportar archivo
//    *  ======================= */
//   const fileName = `FUA-Profesionales-${new Date().getTime()}.xlsx`;
//   XLSX.writeFile(workbook, fileName);
// }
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

	saveAs(data, 'Reporte_FUA_Profesionales.xlsx');
	}


	exportarPDF() {
		const element = document.createElement('div');
		element.innerHTML = this.generarContenidoPDF();
		
		const opt = {
			margin: 1,
			filename: `FUA-Profesionales-${new Date().getTime()}.pdf`,
			image: { type: 'jpeg', quality: 0.98 },
			html2canvas: { scale: 2 },
			jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' }
		};

		html2pdf().set(opt).from(element).save();
	}
	
	private generarContenidoPDF(): string {
		const resumenValor = this.resumenPor.value;
		const titulo = resumenValor === this.RESUMEN_POR_ANIO ? 
			`Reporte FUA por Profesionales - Año ${this.anio.value}` : 
			`Reporte FUA por Profesionales - ${this.meses.find(m => m.value == Number(this.mes.value))?.label} ${this.anio.value}`;

		let html = `
			<div style="padding: 20px;">
				<h2 style="text-align: center; margin-bottom: 20px;">${titulo}</h2>
				<table border="1" style="width: 100%; border-collapse: collapse; font-size: 10px;">
					<thead>
						<tr style="background-color: #343a40; color: white;">
							<th style="padding: 8px;">DNI</th>
							<th style="padding: 8px;">Profesional</th>
							<th style="padding: 8px;">Especialidad</th>
							<th style="padding: 8px;">Establecimiento</th>
							<th style="padding: 8px;">Total Revisadas</th>
							<th style="padding: 8px;">Total Observadas</th>
							<th style="padding: 8px;">Total No Revisadas</th>
							<th style="padding: 8px;">Total General</th>
						</tr>
					</thead>
					<tbody>`;

		this.fuaDiaList.forEach(item => {
			html += `
				<tr>
					<td style="padding: 5px; text-align: center;">${item.NroDNI}</td>
					<td style="padding: 5px;">${item.Profesional}</td>
					<td style="padding: 5px;">${item.Especialidad}</td>
					<td style="padding: 5px;">${item.EstablecimientoSalud}</td>
					<td style="padding: 5px; text-align: center;">${item.TotalFUASRevisadasPorMedicoAuditor}</td>
					<td style="padding: 5px; text-align: center;">${item.TotalFUASObservadas}</td>
					<td style="padding: 5px; text-align: center;">${item.TotalFUASNoRevisadas}</td>
					<td style="padding: 5px; text-align: center;">${item.TotalGeneralFUAS}</td>
				</tr>`;
		});

		html += `
					</tbody>
				</table>
			</div>`;

		if (resumenValor === this.RESUMEN_POR_MES && this.fuaDiaList.length > 0 && this.fuaDiaList[0].Dias) {
			html += `
				<div style="padding: 20px; page-break-before: always;">
					<h3 style="text-align: center; margin-bottom: 20px;">Detalle por Días</h3>
					<table border="1" style="width: 100%; border-collapse: collapse; font-size: 8px;">
						<thead>
							<tr style="background-color: #343a40; color: white;">`;
			
			this.getDiaColumnas().forEach(dia => {
				html += `<th style="padding: 5px;">Día ${dia}</th>`;
			});
			
			html += `
							</tr>
						</thead>
						<tbody>`;

			this.fuaDiaList.forEach(item => {
				html += `<tr>`;
				if (item.Dias) {
					item.Dias.forEach((valorDia: any) => {
						html += `<td style="padding: 5px; text-align: center;">${valorDia}</td>`;
					});
				}
				html += `</tr>`;
			});

			html += `
						</tbody>
					</table>
				</div>`;
		}

		return html;
	}
	
	getDiaColumnas(): number[] {
		console.log('this.fuaDiaList.length', this.fuaDiaList.length);	
		if (this.fuaDiaList.length > 0) {
			return Array(this.fuaDiaList[0].Dias.length).fill(0).map((_, i) => i + 1);
		}
		return [];
	}
	
	getMesColumnas(): string[] {
		return ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
				'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
		];
	}
	
}