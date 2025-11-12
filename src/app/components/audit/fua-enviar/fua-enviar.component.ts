import { Component } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { NgbCalendar } from '@ng-bootstrap/ng-bootstrap';

import { ApiService } from '../../../services/api.service';
import { UserService } from '../../../services/user.service';
import { ToastService } from './../../../services/toast.service';
import { DataListService } from '../../../services/data-list.service';
import { FuaItemDTO } from '../../../models/fua-item-dto';
import { IpressDTO } from '../../../models/ipress-dto';
import { ValidatorToolsService } from '../../../services/validator-tools.service';

import { concatMap, map, catchError, tap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-fua-enviar',
  templateUrl: './fua-enviar.component.html',
  styleUrls: ['./fua-enviar.component.css']
})
export class FuaEnviarComponent {
	frmAuditoria: UntypedFormGroup;
	FerchaActual = new Date();
	mostrarAnulados       = new UntypedFormControl(false);		
	fuaList: FuaItemDTO[] = [];
	sBuscar: string = '';
	page = 1;
	pageSize = 10;
	collectionSize = 0;
	sMensaje: string = 'No existe data cargada';
	lstIpress: IpressDTO[];
	selectedFuas: FuaItemDTO[] = [];
	
	constructor(
			private apiService: ApiService,
			private usersrv: UserService,
			private dt: NgbCalendar,
			private dataList: DataListService,
			private formBuilder: UntypedFormBuilder,
			private valTool: ValidatorToolsService,
			private toastr: ToastService){
		this.frmAuditoria = this.formBuilder.group({
			dFechaIni: new UntypedFormControl(this.FerchaActual.toISOString().substring(0,10)),
			dFechaFin: new UntypedFormControl(this.FerchaActual.toISOString().substring(0,10)),
			sEstadoEnvio: new UntypedFormControl(-1),
			Ipress_Id: new UntypedFormControl(-1),
			sBusqueda: new UntypedFormControl('')
		});
		
		this.ListarIpress();
		this.subsForceUpper(this.frmAuditoria.controls['sBusqueda']);
    }
	
	ngOnInit(): void {
		this.buscarFua();
	}
	
	onChange() {
		this.buscarFua();
	}
	
	buscarFua(){
		const dFechaIni = this.frmAuditoria.get('dFechaIni').value;
		const dFechaFin = this.frmAuditoria.get('dFechaFin').value;
		const nEstadoEnvio = this.frmAuditoria.get('sEstadoEnvio').value;
		const nIpress_Id = this.frmAuditoria.get('Ipress_Id').value;
		const sFuaComodin = this.frmAuditoria.get('sBusqueda').value;
		
		/*console.log('Fecha Ini',dFechaIni);
		console.log('Fecha Fin',dFechaFin);
		console.log('Aceptacion',nEstadoEnvio);
		console.log('Ipress_Id',nIpress_Id);*/
		
		let req = {
			"Ipress_Id": parseInt(nIpress_Id),			
			"dFechaInicio": dFechaIni,
			"dFechaFinal": dFechaFin,
			"filter": "",
			"filterValue": "",
			"sortOrder": "",
			"pageNumber": this.page-1,
			"pageSize": this.pageSize,
			"Estado": 1,
			"EstadoEnvio": parseInt(nEstadoEnvio),
			"sFuaComodin": sFuaComodin,
		};

		this.fuaList = [];
		this.apiService.setLoader('filtro');
		this.apiService.query('FUA/ConsultarParaEnvio',req).subscribe((d)=>{
			this.apiService.remLoader('filtro');
			let result = d.headerResponse.resultResponse;
			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse; //.content
				//this.fuaList = list;
				this.fuaList = Array.isArray(list) ? list : [];
				//this.collectionSize = d.bodyResponse.totalElements;
				//console.log("fuaList: ", this.fuaList);
				if(list.length==0){
					this.sMensaje = `No existen datos de FUA entre las fechas`;
				}				
			}else{
				//this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})
	}
	
	clic_EditarRutaLink(){
		this.apiService.editRutaLinkObs('/auditoria');
	}
	
	onBuscar(pBuscar:string){
		this.sBuscar=pBuscar;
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
	
	subsForceUpper(control: AbstractControl) {
		control.valueChanges.subscribe((value) => {
			let val = ('' + value).toUpperCase();
			control.setValue(val, { emitEvent: false });
		});
	}
	
	onSeleccionarFua() {
		this.selectedFuas = this.fuaList.filter(fua => fua.seleccionado);
	}
	
	enviarFuas() {
		console.log('Enviando FUAs:', this.selectedFuas);

		Swal.fire({
			allowOutsideClick: false,    // evita que se cierre haciendo click fuera
			allowEscapeKey: false,       // evita cerrar con ESC
			text: 'Espere por favor...',
			didOpen: () => {
				Swal.showLoading();
			}
		});
		
		this.apiService.setLoader('envio');

		this.prepararEnvioFua()
		.pipe(
			concatMap(() => this.enviarFuaSis())
		)
		.subscribe({
			next: (paquete: any) => {
				Swal.close();
				if (paquete) {
					Swal.fire('Éxito', paquete.Description ?? 'Envío exitoso', 'success');
				} else {
					Swal.fire('Atención', 'No se pudo realizar el envío', 'warning');
				}
			},
			error: (e) => {
				Swal.close();
				this.apiService.remLoader('envio');
				console.error('Error en el flujo de envío:', e);
				Swal.fire('Error', 'Ocurrió un error durante el envío', 'error');
			},
			complete: () => {
				// Al finalizar toda la cadena
				this.apiService.remLoader('envio');
				this.selectedFuas = [];
				this.buscarFua();
			},
		});
	}
	
	allSelected(): boolean {
		return this.fuaList.length > 0 && this.fuaList.every(fua => fua.seleccionado);
	}

	toggleSelectAll(event: Event): void {
		const checked = (event.target as HTMLInputElement).checked;
		this.fuaList.forEach(fua => fua.seleccionado = checked);
		this.onSeleccionarFua();
	}
		
	prepararEnvioFua() {
		const ids = this.selectedFuas.map((fua) => fua.Fua_Id);
		console.log('ids:', ids);

		const req = {
		ids: ids,
		};

		// Retornamos el observable para poder encadenarlo
		return this.apiService.query('FUA/PrepararEnvio', req).pipe(
		tap((resp: any) => {
			// opcional: revisar respuesta
			console.log('Respuesta PrepararEnvio:', resp);
		}),
		map((resp: any) => {
			// devolver algo útil (si hace falta). Aquí devolvemos el resultResponse
			return resp.headerResponse?.resultResponse ?? null;
		}),
		catchError((e: any) => {
			// manejo de errores y re-throw para que la cadena se interrumpa
			this.apiService.remLoader('envio');
			alert('Error al preparar el envío');
			this.toastr.fail('Error', 'Ocurrió un error al preparar la FUA.');
			console.error('Error prepararEnvioFua:', e);
			return throwError(() => e);
		})
		);
	}
		
	enviarFuaSis() {
		const fechaActual = new Date();
		const year = fechaActual.getFullYear().toString();
		const month = (fechaActual.getMonth() + 1).toString().padStart(2, '0');

		const reqEnvio = {
		Year: year,
		Month: month,
		Reprocess: 'true',
		};

		// Retornamos el observable para que pueda encadenarse con prepararEnvioFua
		return this.apiService.query('Trama/EnviarTramasSis', reqEnvio).pipe(
		map((f: any) => {
			// devolvemos el paquete (o null si no existe)
			return f?.paquete ?? null;
		}),
		catchError((e: any) => {
			this.apiService.remLoader('envio');
			alert('Error al realizar el envío');
			console.error('Error enviarFuaSis:', e);
			return throwError(() => e);
		})
		);
	}		
}