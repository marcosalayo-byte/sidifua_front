import { AfterViewInit, ChangeDetectorRef, Component, OnChanges, OnInit, Output ,EventEmitter,SimpleChanges, ViewChild, ViewContainerRef } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, ValidationErrors } from '@angular/forms';
import { eModulo } from './../../../models/user-dto';
import { ApiService } from './../../../services/api.service';
import { UserService } from './../../../services/user.service';
import { ActividadesPreventivasComponent } from '../actividades-preventivas/actividades-preventivas.component';
import { DatosGeneralesComponent } from '../datos-generales/datos-generales.component';
import { DiagnosticoComponent } from '../diagnostico/diagnostico.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Dx } from './../../../models/dx';
import { ObservacionesComponent } from '../observaciones/observaciones.component';
import { ToastService } from './../../../services/toast.service';
import { eServiceStatus } from './../../../models/api-response';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';
import { VacunasComponent } from '../vacunas/vacunas.component';
import { Observable } from 'rxjs-compat';

@Component({
  selector: 'app-fua-nuevo',
  templateUrl: './fua-nuevo.component.html',
  styleUrls: ['./fua-nuevo.component.css']
})
export class FuaNuevoComponent implements OnInit, AfterViewInit {
	private saveList: {name: string, ussing: boolean, complete: boolean}[] = [];
	private initSave: boolean = false;

	isEdit: boolean = false;
	fua_id: number = 0;

	isRutaLink$:string='';

	@ViewChild(DatosGeneralesComponent) goFUA1: DatosGeneralesComponent;
	@ViewChild(ActividadesPreventivasComponent) goFUA21: ActividadesPreventivasComponent;
	@ViewChild(VacunasComponent) goFUA22: VacunasComponent;
	@ViewChild(DiagnosticoComponent) goFUA3: DiagnosticoComponent;
	@ViewChild(ObservacionesComponent) goObservaciones: ObservacionesComponent;

	//18-08-2023
	@Output() edadCambiada = new EventEmitter<number>();
	parentForm: UntypedFormGroup;

	edad: UntypedFormControl = new UntypedFormControl(0);
	sexo: UntypedFormControl = new UntypedFormControl(0);
	nSaludMaterna: UntypedFormControl = new UntypedFormControl(0);

	updateDxForm: UntypedFormGroup;

	constructor(
		private fb: UntypedFormBuilder,
		private cdRef: ChangeDetectorRef,
		private usersrv: UserService,
		private api: ApiService,
		private toastr: ToastService,
		private router: Router,
		private activatedRouter: ActivatedRoute,
		private modal: NgbModal) {
			this.fua_id = +this.activatedRouter.snapshot.paramMap.get('fua_id');
			console.log(this.fua_id ,'ID Fua ====>');
			this.api.editIdFuaObs(this.fua_id);           //IdFua Observable
			if(this.fua_id>0){
				this.isEdit = true;
			}
	}

	ngOnInit(): void {
		this.obtenerRutaLink().subscribe((valor) =>{
			this.isRutaLink$ = valor;
		});

		//18-08-2023
		this.parentForm = this.fb.group({
			dPerFechaNacimiento: [''],
			edad: [0]
		});

		this.saveList = [
			{name: 'FUA1', ussing: false, complete: false},
			{name: 'FUA2', ussing: false, complete: false},
			{name: 'FUA21', ussing: false, complete: false},
			{name: 'FUA22', ussing: false, complete: false},
			{name: 'FUA3', ussing: false, complete: false},
			{name: 'OBSERVACIONES', ussing: false, complete: false},
			{name: 'LOG_1', ussing: false, complete: false},
			{name: 'LOG_2', ussing: false, complete: false},
			{name: 'LOG_3', ussing: false, complete: false},
			{name: 'LOG_4', ussing: false, complete: false}]

		this.updateDxForm = this.fb.group({
		  LstMedicamentoEntregaActualizar: this.fb.array([]),
		  LstProductoSanitarioEntregaActualizar: this.fb.array([]),
		  LstProcedimientoEntregaActualizar: this.fb.array([]),
		  LstSubComponenteEntregaActualizar: this.fb.array([])
		})
	}

	private getUpdListDx(key: string): UntypedFormArray{
		return this.updateDxForm.get(key) as UntypedFormArray;
	}

	private getUpdListDxByType(type: string): UntypedFormArray{
		return this.getUpdListDx(this.getUpdListName(type));
	}

	private getReqLogListByType(type: string){
		let obj = {};
		obj[this.getUpdListName(type)] = this.getUpdListDxByType(type).value;
		return obj;
	}

	private getUpdListName(type: string): string{
		switch(type){
			case 'producto':
				return 'LstMedicamentoEntregaActualizar';
			case 'dispositivo':
				return 'LstProductoSanitarioEntregaActualizar';
			case 'procedimiento':
				return 'LstProcedimientoEntregaActualizar';
			case 'subcomponente':
			return 'LstSubComponenteEntregaActualizar';
		}
	}

	addUpd(upd: {type: string, data: any}){
		let search_list_name: string = this.getUpdListName(upd.type);

		let fa_value: any[] = this.updateDxForm.get(search_list_name).value;
		let fi = fa_value.findIndex((i)=>i.id==upd.data.id);

		console.log('[FUA NUEVO] ADD-UPD: SEARCH EXIST VALUE WITH INDEX',fi);

		if(fi===-1){
			this.getUpdListDx(search_list_name).push(this.fb.group(upd.data));
		}else{
			this.getUpdListDx(search_list_name).at(fi).reset(upd.data);
		}

		console.log('[FUA NUEVO] ADD-UPD: ',this.getUpdListDx(search_list_name));
	}

	ngAfterViewInit(){
		this.cdRef.detectChanges();

		if(this.isEdit){
			this.loadFUA();
		}
	}

	ObtenerEdad_FuaNuevo(edad: number) {
		this.edad.setValue(edad);
		this.edadCambiada.emit(edad);

		console.log('[FUA-NUEVO] Edad recibida de Datos-generales:', edad);
	}

	obtenerNroSaludMaterna(saludMaterna:number){
		console.log('[FUA NUEVO] Salud materna recibida', saludMaterna);
		// this.nSaludMaterna=saludMaterna;
		this.nSaludMaterna.setValue(saludMaterna);
	}

	recibeSexo(sexo: number){
		console.log('[FUA NUEVO] RECIBE SEXO', sexo);
		this.sexo.setValue(sexo);
	}

	saveDisabledFull(): boolean{
		console.log('prueba',this.goFUA1);
		if(this.goFUA1==undefined) return false;
		if(!this.goFUA1.perGeneral()) return false;//valida que pueda editar aunque no tenga permisos de creacion
		return !this.goFUA1.dataForm.valid;
	}

	confirmSave(){
		// Validaciones
		let oFua1=this.goFUA1.dataForm.value;

		console.log('oFua1.nFuaIpress_Id', oFua1.nFuaIpress_Id);
		if(oFua1.nFuaIpress_Id===0){
			this.toastr.info('Seleccione un..');
			return;
		}
		else if(oFua1.sPerDocumento==''){
			this.toastr.info('ingrese un nº de documento porfavor');
			return;
		}
		else if(oFua1.sPerApellidoPaterno==''){
			this.toastr.info('Ingrese el apellido paterno porfavor');
			return;
		}
		else if(oFua1.sPerApellidoMaterno==''){
			this.toastr.info('Ingrese el apellido materno porfavor');
			return;
		}
		else if(oFua1.sPerPrimerNombre==''){
			this.toastr.info('Ingrese el nombre porfavor');
		return;
		}
		else if(oFua1.dPerFechaNacimiento===null){
			this.toastr.info('Ingrese la fecha de nacimiento porfavor');
			return;
		}
		else if( !oFua1.dFUAFechaAtencion){
			this.toastr.info('Ingrese la fecha de atención porfavor');
			return;
		}
		else if(oFua1.Fua_Id!==0){
			if(parseInt(oFua1.nFUAPrestacion_Id)===null || parseInt(oFua1.nFUAPrestacion_Id)===undefined || parseInt(oFua1.nFUAPrestacion_Id)===1){
				this.toastr.info('Seleccione un código de prestacion porfavor');
				return;
			}
		}

		const modal = this.modal.open(ConfirmacionComponent, { backdrop: 'static', keyboard: false, centered: true });
		modal.componentInstance.description = '¿Seguro de guardar la información?'
		modal.result
		.then((confirm: boolean)=>{
			if(confirm){
				console.log('listo pára guardar ==========================>');
				this.saveFull();
			}
		})
	}

	confirmCancel(){
		const modal = this.modal.open(ConfirmacionComponent);

		modal.componentInstance.description = '¿Seguro que desea cancelar?'
		modal.result
		.then((confirm: boolean)=>{
			if(confirm){
				this.router.navigate(['/fua']);
			}
		})
	}

	saveFull(){
		//console.log(this.goFUA1.dataForm.value,'this.goFUA1.dataForm.value <=======>');
		//console.log(this.goFUA3.dataForm.value,'this.goFUA3.dataForm.value <=======>');

		let message: string[] = [];
		console.log('guardado general');

		//actualizacion de FUA_ID en FUA2 y FUA3
		//console.log('objeto Fua data 1 ===>',this.goFUA1.dataForm.value);

		// console.log('prueba',this.goFUA1.dataForm.Fua_id);
		this.goFUA1.dataForm.get('Fua_Id').valueChanges.subscribe((value)=>{
		  //console.log('[FUA GENERAL] [FUA1] cambio Fua_Id, actualizando 2 y 3');
			this.updFuaIdsOn2And3(value);
			})

		//FUA 1
		if(this.usersrv.hasPermission(eModulo.GENERAL)){
			if(this.goFUA1.dataForm.valid){
				console.log('ENTRÓ EN SAVE FUA1');
				this.saveFUA1()
				console.log('SALIO DE SAVE FUA1');
			}else{
				this.getFormValidationErrors(this.goFUA1.dataForm);
			}
		}

		//FUA 21
		if(this.usersrv.hasPermission(eModulo.TRIAJE)){
			if(this.goFUA21.dataForm.valid){
				this.saveFUA21();
			}else{
				//SI NO ES VALIDO Y EL FUA_ID ES 0, DEBE ESPERAR QUE ACTUALIZE el goFUA2.Fua_Id
				if(this.getV(this.goFUA1.dataForm,'Fua_Id')==0){
					this.goFUA21.dataForm.get('Fua_Id').valueChanges.subscribe((v)=>{
						this.saveFUA21();
					})
				}

				this.getFormValidationErrors(this.goFUA21.dataForm);
			}
		}

		//FUA 22
		if(this.usersrv.hasPermission(eModulo.VACUNAS)){
			if(this.goFUA22.dataForm.valid){
				this.saveFUA22();
			}else{
				//SI NO ES VALIDO Y EL FUA_ID ES 0, DEBE ESPERAR QUE ACTUALIZE el goFUA2.Fua_Id
				if(this.getV(this.goFUA1.dataForm,'Fua_Id')==0){
					this.goFUA22.dataForm.get('Fua_Id').valueChanges.subscribe((v)=>{
						//console.log('[FUA22] guardado esperando actualizacion de FUA1.Fua_Id');
						this.saveFUA22();
					})
				}

				this.getFormValidationErrors(this.goFUA22.dataForm);
			}
		}

		//console.log(this.goFUA3.dataForm.value,'this.goFUA3.dataForm.value <=======>');
		//FUA 3
		if(this.usersrv.hasPermission(eModulo.DIAGNOSTICO)){
			if(this.goFUA3.dataForm.valid){
				//console.log('[FUA NUEVO] FUA3 GUARDAR, ES VALIDO',this.goFUA3.dataForm.value);
				this.saveFUA3();
			}else{
				//SI NO ES VALIDO Y EL FUA_ID ES 0, DEBE ESPERAR QUE ACTUALIZE el goFUA3.Fua_Id
				if(this.getV(this.goFUA1.dataForm,'Fua_Id')==0){
					this.goFUA3.dataForm.get('Fua_Id').valueChanges.subscribe((v)=>{
						//console.log('[FUA3] guardado esperando actualizacion de FUA1.Fua_Id');
						this.saveFUA3();
					})
				}

				this.getFormValidationErrors(this.goFUA3.dataForm);
			}
		}

		//LOGS
		this.saveLogs();

		//OBSERVACIONES
		//this.saveObservaciones();
		/* */
		if(this.goObservaciones.dataForm.valid){
			console.log('[FUA NUEVO] OBSERVACIONES GUARDAR, ES VALIDO',this.goObservaciones.dataForm.value);
			this.saveObservaciones();
		}else{
			//SI NO ES VALIDO Y EL FUA_ID ES 0, DEBE ESPERAR QUE ACTUALIZE el goObservaciones.Fua_Id
			if(this.getV(this.goFUA1.dataForm,'Fua_Id')==0){
				this.goObservaciones.dataForm.get('Fua_Id').valueChanges.subscribe((v)=>{
					console.log('[OBSERVACIONES] guardado esperando actualizacion de FUA1.Fua_Id');
					this.saveObservaciones();
				})
			}

			this.getFormValidationErrors(this.goObservaciones.dataForm);
		}

		//CONFIRMAR GUARDADO TOTAL
		this.checkIfAllIsSave();
	}

	private updFuaIdsOn2And3(value: number){
		console.log('1 revision',value);
		//this.goFUA2.dataForm.get('Fua_Id').setValue(value);
		this.goFUA21.dataForm.get('Fua_Id').setValue(value);
		this.goFUA22.dataForm.get('Fua_Id').setValue(value);
		this.goFUA3.dataForm.get('Fua_Id').setValue(value);
		this.goObservaciones.dataForm.get('Fua_Id').setValue(value);
		console.log('2 revision',value);
	}

	private checkIfAllIsSave(count: number = 1){
		//SI LA INICIACION DE GUARDADO SE CANCELA, AHI MUERE EL CHEQUEaveO
		if(!this.initSave){
			console.log('[FUA-NUEVO] checkIfAllIsSave() cancelado por retorno negativo en guardarFUA1');
			this.recetall();
			return;
		}

		if(!this.isAllSave()){
			setTimeout(()=>{
				if(count<30){
					this.checkIfAllIsSave(count+1)
				}else{
					this.initSave = false;
					this.recetall();
					//this.toastr.error('NO SE PUDO CONFIRMAR QUE TODA LA DATA FUERA GUARDADA');
				}
			},500)
		}else{
			this.initSave = false;
			this.toastr.success('TODA LA DATA GUARDADA');
			this.router.navigate(['/fua']);
		}
	}

	private saveFUA1(){
		//console.log('verrrrr===>');
		this.setUssing('FUA1');

		const datax = this.goFUA1.dataForm.getRawValue();
		console.log('[FUA1] data real',datax);

		let data = datax;
		data = this.api.parseFMSAC(data, {noParseDates:['dFuaHoraAtencion']});

		console.log('[FUA1] enviar',data);

		this.api.setLoader('fua_full');

		this.initSave = true;
		this.api.query('FUA/Guardar1', data).subscribe((d)=>{
			this.api.remLoader('fua_full');
			console.log('[FUA1] data response',d.bodyResponse);
			let result = d.headerResponse.resultResponse;

			console.log('result.Status=====> ', result.Status);
			console.log('result.Description=====> ',result.Description);

			if(result.Status==eServiceStatus.OK){
				this.setComplete('FUA1');
				this.toastr.info('FUA 1 guardada correctamente');
				this.setV(this.goFUA1.dataForm,'Fua_Id',d.bodyResponse.Fua_Id);
			}else{
				this.initSave = false;
				this.toastr.fail(result.Status,result.Description);
				console.log(result);
			}
		},
		(e)=>{
			this.setComplete('FUA1');
			this.api.remLoader('fua_full');
		})
	}

	private saveFUA21(){
		this.setUssing('FUA21');
		const datax2 = this.goFUA21.dataForm.getRawValue();
		//console.log('[FUA21] data real',datax2);

		let data = datax2;
		data = this.api.parseFMSAC(data, {noParseNumbers:['nFuaPA']});
		data.sFuaPASistolica = String(data.sFuaPASistolica ?? '');
		data.sFuaPADiastolica = String(data.sFuaPADiastolica ?? '');

		//console.log("Data a guardar FUA 21", data);

		this.api.setLoader('fua_full');
		this.api.query('FUA/Guardar21', data).subscribe((d)=>{
			this.api.remLoader('fua_full');
			//console.log('[FUA21] data response',d.bodyResponse);
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				this.setComplete('FUA21');
				this.toastr.info('FUA 21 guardada correctamente');
			}else{
				console.log('ENTRO EN EL ELSE');
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.setComplete('FUA21');
			this.api.remLoader('fua_full');
		})
	}

	private saveFUA22(){
		this.setUssing('FUA22');

		const datax2 = this.goFUA22.dataForm.getRawValue();
		console.log('[FUA22] data real',datax2);

		let data = datax2;
		data = this.api.parseFMSAC(data);

		console.log('[FUA22] enviar',data);

		this.api.setLoader('fua_full');
		this.api.query('FUA/Guardar22', data).subscribe((d)=>{
			this.api.remLoader('fua_full');
			console.log('[FUA22] data response',d.bodyResponse);
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				this.setComplete('FUA22');
				this.toastr.info('FUA 22 guardada correctamente');
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.setComplete('FUA22');
			this.api.remLoader('fua_full');
		})
	}

	private saveFUA3(count: number = 1){
		if(!this.goFUA3.checkIfDxsFuaIdIsValid()){
			//console.log('[SAVE FUA3] Esperando Reflejo de Fua_Id para Dxs hijos, vez:',count);
			setTimeout(()=>{
				if(count<10){
					this.saveFUA3(count+1)
				}
			},500)
			return;
		}

		if(!this.goFUA3.checkIfHasDxs()){
			//console.log('[SAVE FUA3] No hay Dxs, GUARDADO NO ENVIADO');
			return;
		}

		this.setUssing('FUA3');

		const datax3 = this.goFUA3.dataForm.getRawValue();
		//console.log('[FUA3] data real',datax3);

		let data = datax3;
		data = this.api.parseFMSAC(data);

		//console.log('[FUA3] enviar',data);

		this.api.setLoader('fua_full');
		this.api.query('FUA/Guardar3', data).subscribe((d)=>{
			this.api.remLoader('fua_full');
			//console.log('[FUA3] data response',d.bodyResponse);
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				this.setComplete('FUA3');
				this.toastr.info('FUA 3 guardada correctamente');
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.setComplete('FUA3');
			this.api.remLoader('fua_full');
		})
	}

	saveLogs(){
		let log_productos: any[] = this.getUpdListDxByType('producto').value;
		let log_dispositivos: any[] = this.getUpdListDxByType('dispositivo').value;
		let log_procedimientos: any[] = this.getUpdListDxByType('procedimiento').value;
		let log_subcomponentes: any[] = this.getUpdListDxByType('subcomponente').value;

		if(log_productos.length>0){
			this.setUssing('LOG_1');
			this.api.query('Medicamento/GuardarAtencion',this.getReqLogListByType('producto')).subscribe((d)=>{
				let result = d.headerResponse.resultResponse;
				if(result.Status==eServiceStatus.OK){
					this.setComplete('LOG_1');
					this.toastr.info('LOG PRODUCTOS enviado correctamente');
					this.getUpdListDxByType('producto').clear();
				}else{
					this.toastr.fail(result.Status,result.Description);
				}
			},
			(e)=>{
				this.setComplete('LOG_1');
			})
		}

		if(log_dispositivos.length>0){
			this.setUssing('LOG_2');
			this.api.query('ProductoSanitario/GuardarAtencion',this.getReqLogListByType('dispositivo')).subscribe((d)=>{
				let result = d.headerResponse.resultResponse;
				if(result.Status==eServiceStatus.OK){
					this.setComplete('LOG_2');
					this.toastr.info('LOG DISPOSITIVOS enviado correctamente');
					this.getUpdListDxByType('dispositivo').clear();
				}else{
					this.toastr.fail(result.Status,result.Description);
				}
			},
			(e)=>{
				this.setComplete('LOG_2');
			})
		}

		if(log_procedimientos.length>0){
			this.setUssing('LOG_3');
			this.api.query('Procedimiento/GuardarAtencion',this.getReqLogListByType('procedimiento')).subscribe((d)=>{
				let result = d.headerResponse.resultResponse;
				if(result.Status==eServiceStatus.OK){
					this.setComplete('LOG_3');
					this.toastr.info('LOG PROCEDIMIENTOS enviado correctamente');
					this.getUpdListDxByType('procedimiento').clear();
				}else{
					this.toastr.fail(result.Status,result.Description);
				}
			},
			(e)=>{
				this.setComplete('LOG_3');
			})
		}

		if(log_subcomponentes.length>0){
			this.setUssing('LOG_4');
			this.api.query('SubComponente/GuardarAtencion',this.getReqLogListByType('subcomponente')).subscribe((d)=>{
				let result = d.headerResponse.resultResponse;
				if(result.Status==eServiceStatus.OK){
					this.setComplete('LOG_4');
					this.toastr.info('LOG SUBCOMPONENTES enviado correctamente');
					this.getUpdListDxByType('subcomponente').clear();
				}else{
					this.toastr.fail(result.Status,result.Description);
				}
			},
			(e)=>{
				this.setComplete('LOG_4');
			})
		}
	}

	saveObservaciones(count: number = 1){
		if(!this.goObservaciones.checkIfObsFuaIdIsValid()){
			//console.log('[SAVE OBSERVACIONES] Esperando Reflejo de Fua_Id para Obs hijos, vez:',count);
			setTimeout(()=>{
				if(count<10){
					this.saveObservaciones(count+1)
				}
			},500)
			return;
		}

		this.setUssing('OBSERVACIONES');
		const dataxo = this.goObservaciones.dataForm.getRawValue();
		//console.log('[OBSERVACIONES] data real',dataxo);

		let data = dataxo;
		data = this.api.parseFMSAC(data);

		//console.log('[OBSERVACIONES] enviar',data);
		this.api.setLoader('fua_full');
		this.api.query('FUA/GuardarObservaciones', data).subscribe((d)=>{
			this.api.remLoader('fua_full');
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				this.setComplete('OBSERVACIONES');
				this.toastr.info('Observaciones guardada correctamente');
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.setComplete('OBSERVACIONES');
			this.api.remLoader('fua_full');
		})
	}


	@ViewChild(DiagnosticoComponent) child_dx: DiagnosticoComponent;
	private loadFUA(){
		let req = {
		  id: this.fua_id
		}

		this.api.query('FUA/ConsultarxId', req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				//console.log('Consulta VALIDA', d.bodyResponse);
				let FUA1: object = d.bodyResponse.Fua1;
				let FUA2: object = d.bodyResponse.Fua2;
				let FUA21: object = d.bodyResponse.Fua2;//Fua21
				let FUA22: object = d.bodyResponse.Fua22;
				let FUA3: Dx[] = d.bodyResponse.Fua3;
				let OBS: object[] = d.bodyResponse.Observacion;

				console.log('RESPONSE FUA22');
				console.log('==============');
				console.log(d.bodyResponse.Fua22);
				console.log('SETEAND FUA1');
				console.log(d.bodyResponse.Fua1);
				for(const prop in FUA1){
					//console.log(`${prop}: ${FUA1[prop]}`);
					if(FUA1[prop]!==null && this.goFUA1.dataForm.get(prop)!==null){
						this.goFUA1.dataForm.get(prop).setValue(FUA1[prop]);
					}
				}

				console.log('SETEAND FUA21');
				for(const prop in FUA21){
					console.log(`${prop}: ${FUA21[prop]}`);
					if(FUA21[prop]!==null/* && this.goFUA2.dataForm.get(prop)!==null*/){
						this.goFUA21.dataForm.get(prop).setValue(FUA21[prop]);
					}
				}

				console.log('SETEAND FUA22');
				for(const prop in FUA22){
					console.log(`${prop}: ${FUA22[prop]}`);
					if(FUA22[prop]!==null/* && this.goFUA2.dataForm.get(prop)!==null*/){
						this.goFUA22.dataForm.get(prop).setValue(FUA22[prop]);
						console.log('SETEAND FUA22[prop]', prop, ' ', FUA22[prop]);
					}
				}

				console.log('SETEAND FUA3');
				FUA3.forEach((dx)=>{
					let dataForm = this.fb.group({
						dDiaFecha_Act: '',
						nDiaUsuario_Id: 0,
						Diagnostico_Id: 0,
						Fua_Id:0,
						sDiaDescripcionIngreso: [''],
						sDiaTipoIngreso: [''],
						sDiaCIE10Ingreso: [''],
						sDiaDescripcionSalida: [''],
						sDiaTipoSalida: [''],
						sDiaCIE10Salida: [''],
						LstDiagnostico_Medicamento: this.fb.array([]),
						LstDiagnostico_ProductoSanitario: this.fb.array([]),
						LstDiagnostico_Procedimiento: this.fb.array([]),
						LstDiagnostico_SubComponente: this.fb.array([])
					})

					const edit_dx = JSON.parse(JSON.stringify(dx));
					delete edit_dx.LstDiagnostico_Medicamento;
					delete edit_dx.LstDiagnostico_ProductoSanitario;
					delete edit_dx.LstDiagnostico_Procedimiento;
					delete edit_dx.LstDiagnostico_SubComponente;
					dataForm.reset(edit_dx);
					dx.LstDiagnostico_Medicamento.forEach((d)=>{
						(dataForm.get('LstDiagnostico_Medicamento') as UntypedFormArray).push(this.fb.group(d));
					})

					dx.LstDiagnostico_ProductoSanitario.forEach((d)=>{
						(dataForm.get('LstDiagnostico_ProductoSanitario') as UntypedFormArray).push(this.fb.group(d));
					})

					dx.LstDiagnostico_Procedimiento.forEach((d)=>{
						(dataForm.get('LstDiagnostico_Procedimiento') as UntypedFormArray).push(this.fb.group(d));
					})

					dx.LstDiagnostico_SubComponente.forEach((d)=>{
						(dataForm.get('LstDiagnostico_SubComponente') as UntypedFormArray).push(this.fb.group(d));
					})

					this.child_dx.addDx(dataForm);
					console.log('HIZO LOAD AL DX',dataForm)
				})

				console.log('SETEAND OBSERVACIONES');

				OBS.forEach((ob)=>{
					this.goObservaciones.addData(this.fb.group(ob));
				})

				this.updFuaIdsOn2And3(this.fua_id);
			}else{
				this.router.navigate(['/fua']);
				this.toastr.fail(result.Status,result.Description);
			}
		})
	}

	private getFormValidationErrors(dataForm: UntypedFormGroup) {
		Object.keys(dataForm.controls).forEach(key => {
			const controlErrors: ValidationErrors = dataForm.get(key).errors;
			if (controlErrors != null) {
				Object.keys(controlErrors).forEach(keyError => {
					console.log('Key control: ' + key + ', keyError: ' + keyError + ', err value: ', controlErrors[keyError]);
				});
			}
		});
	}

	private getFormValidationErrorsV2(dataForm: UntypedFormGroup | UntypedFormArray) {
		if (dataForm instanceof UntypedFormGroup) {
			Object.keys(dataForm.controls).forEach(key => {
				const control = dataForm.get(key);
				if (control instanceof UntypedFormGroup || control instanceof UntypedFormArray) {
					this.getFormValidationErrorsV2(control);
				}
				else {
					const controlErrors: ValidationErrors = control.errors;
					if (controlErrors != null) {
						Object.keys(controlErrors).forEach(keyError => {
							console.log('Key control: ' + key + ', keyError: ' + keyError + ', err value: ',
								controlErrors[keyError]);
						});
					}
				}
			});
		} else if (dataForm instanceof UntypedFormArray) {
			dataForm.controls.forEach((control, index) => {
				if (control instanceof UntypedFormGroup || control instanceof UntypedFormArray) {
					this.getFormValidationErrorsV2(control);
				} else {
					const controlErrors: ValidationErrors = control.errors;
					if (controlErrors != null) {
						Object.keys(controlErrors).forEach(keyError => {
							console.log('Key control: [FormArray index ' + index + '], keyError: ' + keyError + ', err value: ',
							controlErrors[keyError]);
						});
					}
				}
			});
		}
	}

	private getV(dataForm: UntypedFormGroup, control: string): any{
		return dataForm.get(control).value;
	}

	private setV(dataForm: UntypedFormGroup, control: string, value: any){
		dataForm.get(control).setValue(value);
	}

	private recetall(){
		this.saveList.forEach((i,index)=>{
			this.saveList[index].ussing = false;
			this.saveList[index].complete = false;
		})
	}

	private setUssing(name: string){
		let index = this.saveList.findIndex((i)=>i.name==name);
		if(index!=-1){
			this.saveList[index].ussing = true;
		}
	}

	private setComplete(name: string){
		let index = this.saveList.findIndex((i)=>i.name==name);
		if(index!=-1){
			this.saveList[index].complete = true;
		}
	}

	isAllSave(): boolean{
		let all: boolean = this.saveList.filter((i)=>i.ussing&&i.complete==false).length==0
		console.log('[isAllSave]',all);
		return all;
	}

	scroll(id: string) {
		let el = document.getElementById(id);
		el.scrollIntoView();
	}

	check(){
		this.getFormValidationErrors(this.goFUA1.dataForm);
		this.getFormValidationErrors(this.goFUA21.dataForm);
		this.getFormValidationErrors(this.goFUA22.dataForm);
		this.getFormValidationErrors(this.goFUA3.dataForm);
	}

	obtenerRutaLink(): Observable<string> {
		return this.api.isRutaLinkObs;
	}
}
