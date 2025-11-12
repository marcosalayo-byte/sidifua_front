import { Component } from '@angular/core';
import { ApiService } from './../../../services/api.service';
import { ActivatedRoute } from '@angular/router';
import { ExamenDto, ExamenDtoApi } from '../../../models/examen';
import { ResultadoDto } from '../../../models/resultado';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, FormsModule } from '@angular/forms';
import { MessageAlertService } from '../../../services/message-alert.service';
import { eServiceStatus } from './../../../models/api-response';

@Component({
  selector: 'app-procedimiento-laboratorio',
  templateUrl: './procedimiento-laboratorio.component.html',
  styleUrls: ['./procedimiento-laboratorio.component.css']
})
export class ProcedimientoLaboratorioComponent {
	ocultarTd = false;
	bEnviarExamen = true;
	
	DiaProcedimiento_Id: number;
	oProcedimiento: any;
	oProcedimientoLaboratorio: any;
	oPersonalAtencion: any;
	nUsuario_Id = 0;
	
	sMensaje: string = 'No existe data cargada';
	myForm: UntypedFormGroup;
	nEdad: number;
	FechaSistema: Date;
	
	lstExamen: ExamenDtoApi[] = [];
	lstExamenResultado: ResultadoDto[] = [];
	
	//Datos para verificar si existen examenes
	nExisteResultadoExamen = false;
	sClassAlert = 'alert alert-warning'
	sMsgClass1 = 'Seleccione un examen por favor'
	sMsgClass2 = '';
	
	constructor(private apiService: ApiService, private route: ActivatedRoute, private fb: UntypedFormBuilder, private messageAlert : MessageAlertService) {}

	ngOnInit(): void {
		this.FechaSistema = new Date();
		console.log('this.FechaSistema', this.FechaSistema);
		this.DiaProcedimiento_Id = +this.route.snapshot.paramMap.get('Item')!;
		
		const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
		this.nUsuario_Id=usuarioLocalStorage.param1;
		
		this.obtenerProcedimiento();
		this.obtenerProcedimientoLaboratorio();	

		this.myForm = this.fb.group({
			Examen_Id: new UntypedFormControl(0),
			ResultadoExamen: new UntypedFormControl('')
		});

				
	}
	
	obtenerProcedimiento(){
		let req = {
			"Id": this.DiaProcedimiento_Id
		};
		
		this.apiService.query('Procedimiento/ProcedimientoPorDiagnosticoProcedimientoId',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			
			if(result.Status=='OK'){
				this.oProcedimiento = d.bodyResponse;
				
				console.log('---------------------');
				console.log(this.oProcedimiento);
				//console.log(d.bodyResponse.content);
			}
		},
		(e)=>{
		  this.sMensaje = 'Ocurrio un error al realizar la consulta';
		  // this.apiService.remLoader('filtro');
		})
	}
	
	obtenerProcedimientoLaboratorio(){
		let req = {
			"Id": this.DiaProcedimiento_Id
		};
		
		this.apiService.query('ProcedimientoLaboratorio/ProcedimientoLaboratorioPorId',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			
			if(result.Status=='OK'){
				this.oProcedimientoLaboratorio = d.bodyResponse;
				
				console.log('oProcedimientoLaboratorio');
				console.log('---------------------');
				console.log(this.oProcedimientoLaboratorio);
				console.log('oProcedimientoLaboratorio.Paciente: ', this.oProcedimientoLaboratorio.Paciente);
				console.log('---------------------');
				console.log('---------------------');
				this.obtenerEdadPaciente();
				this.obtenerPersonalAtencion();
				this.obtenerExamen();
			}
		},
		(e)=>{
		  this.sMensaje = 'Ocurrio un error al realizar la consulta';
		  // this.apiService.remLoader('filtro');
		})
	}
	
	obtenerPersonalAtencion(){
		let req = {
			"Id": this.oProcedimientoLaboratorio.Diagnostico_Id
		};
				
		this.apiService.query('PersonalAtencion/GetPersonalAtencionByDiagnosticoId',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			
			if(result.Status=='OK'){
				this.oPersonalAtencion = d.bodyResponse;
				
				console.log('oProcedimientoLaboratorio');
				console.log('---------------------');
				console.log(this.oProcedimientoLaboratorio);
				console.log('oProcedimientoLaboratorio.Paciente: ', this.oProcedimientoLaboratorio.Paciente);
				console.log('---------------------');
				console.log('---------------------');
				this.obtenerEdadPaciente();
			}
		},
		(e)=>{
		  this.sMensaje = 'Ocurrio un error al realizar la consulta';
		  // this.apiService.remLoader('filtro');
		})
	}

	obtenerEdadPaciente(){
		console.log('*********** obtenerEdadPaciente *****************');
		console.log('this.oProcedimientoLaboratorio.FechaNacimiento', this.oProcedimientoLaboratorio.FechaNacimiento);
		let sEdad: string = this.oProcedimientoLaboratorio.FechaNacimiento;
		this.nEdad = this.ObtenerEdad(sEdad);
	}
	
	ObtenerEdad(sFechaNac:string): number {
		const birthDate = new Date(sFechaNac);
		const today = new Date();
		let age = today.getFullYear() - birthDate.getFullYear();
    
		const birthMonth = birthDate.getMonth();
		const todayMonth = today.getMonth();
		if (todayMonth < birthMonth || (todayMonth === birthMonth && today.getDate() < birthDate.getDate())) {
			age--;
		}
		return age;
	}

	obtenerExamen(){
		let req = {
			"Id": this.oProcedimientoLaboratorio.Procedimiento_Id 
		};

		this.apiService.setLoader('filtro');
		this.apiService.query('Examen/ExamenByProcedimientoId',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			
			if(result.Status=='OK'){
				//let list: any[] = d.bodyResponse//
				
				//this.lstExamen = list
				console.log('ver lstExamen',this.lstExamen);
				
				const viewValue2ToFind = this.oProcedimientoLaboratorio.Procedimiento_Id.toString();
				const oExamen: any = d.bodyResponse;//this.lstExamen.find(examen => examen.viewValue2 === viewValue2ToFind);
				
				if (oExamen) {
					console.log("Examen encontrado:", oExamen.value);
					console.log("Examen encontrado:", oExamen);
					this.myForm.get('Examen_Id').setValue(oExamen.value)
					
					this.llenarExamen(oExamen);
				} else {
					console.log("Examen no encontrado");
				}
				
				/*if(list.length==0){
					this.sMensaje = 'No existen datos de la prestacion';
				}*/
			}else{
				// this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
		  this.sMensaje = 'Ocurrio un error al realizar la consulta';
		  // this.apiService.remLoader('filtro');
		})
	}
	
	llenarExamen(oExamen: any) {
		const nExamen_Id = oExamen.Examen_Id;
		//this.sOptSeleccionado=oExamen.viewValue2;
		
		if(nExamen_Id!=0){
			this.bEnviarExamen=false;
			this.obtenerExamenResultado(parseInt(nExamen_Id),this.oProcedimientoLaboratorio.Fua_Id);
		} else{
			this.sMsgClass1  = ''
			this.sMsgClass2  = ''
			
			this.sClassAlert = 'alert alert-warning';
			this.sMsgClass1  = ' Seleccione un examen por favor'
			
			this.bEnviarExamen = true;
			this.lstExamenResultado = [];
			return;
		}
    
		this.existeResultadoLab(parseInt(nExamen_Id),this.oProcedimientoLaboratorio.Fua_Id)
		.then((resultadoExiste) => {
			if (resultadoExiste){
				this.sClassAlert = 'alert alert-primary';
				this.sMsgClass2  =', tiene resultados almacenados';
			}else{
				this.sClassAlert = 'alert alert-danger';
				this.sMsgClass2  = ', No tiene resultados almacenados';
			}
		
		//this.sMsgClass1=" El examen de : "+ this.sOptSeleccionado+ this.sMsgClass2;
		})
		.catch((error) => {
			console.error('Error: ', error);
		});
	}

	obtenerExamenResultado(pExamen_Id : number,pFua_Id :number){
		console.log('pExamen_Id metodo obtener',pExamen_Id);
		
		let req = {
			"Fua_Id": pFua_Id,
			"Examen_Id": pExamen_Id,
			"nResEstado": 1,
		};
   
		this.apiService.setLoader('filtro');
		this.apiService.query('ResultadoLaboratorio/ObtenerExamenResultados',req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;

			if(result.Status=='OK'){
				let list: any[] = d.bodyResponse

				this.lstExamenResultado = list

				console.log('ver lstExamenResultado [Obtener]',this.lstExamenResultado);

				if(list.length==0){
					this.sMensaje = 'No existen datos de la prestacion';
				}
			}else{
				// this.toastr.fail(result.Status,result.Description);
			}
		},
		(e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})
	}
	
	grabarResultados(){
		console.log('------ DENTRO DE ENVIAR -----');
		console.log('this.myForm.get(ResultadoExamen).value', this.myForm.get('ResultadoExamen').value);
		if (this.lstExamenResultado.length === 1) {
			this.lstExamenResultado[0].ResultadoExamen = this.lstExamenResultado[0].sResResultado;
		} else if (this.lstExamenResultado.length > 1) {
			this.lstExamenResultado.forEach(oExam => {
				oExam.ResultadoExamen = this.myForm.get('ResultadoExamen')?.value;
			});
		}
  
		this.lstExamenResultado.forEach(oExam => {
			oExam.Fua_Id = this.oProcedimientoLaboratorio.Fua_Id;
			oExam.nResUsuario_Id = this.nUsuario_Id;
			oExam.nResProcedimientoId = this.oProcedimientoLaboratorio.Procedimiento_Id;
		});

		console.log('lstExamenResultado',this.lstExamenResultado);

		this.messageAlert.alert_load('Espere porfavor...');

		this.apiService.query('ResultadoLaboratorio/Guardar',this.lstExamenResultado).subscribe((d)=>{    
			console.log('[lstResultadoLabDto] data response',d.headerResponse.resultResponse);
			let result = d.headerResponse.resultResponse;
			console.log('data response **',d.bodyResponse);
			let usu:ResultadoDto[] = d.bodyResponse

			if(result.Status==eServiceStatus.OK){
				this.messageAlert.alert_close();    
				this.messageAlert.alert_success('success','Proceso','El Examen se ha guardado correctamente');
			}else{  
				this.messageAlert.alert_error('error','Error..!',result.Description);
			}
		},
		(e)=>{
			console.log(e);
		})
	}
	
	existeResultadoLab(pExamen_Id: number, pFua_Id: number): Promise<boolean> {
		return new Promise<boolean>((resolve, reject) => {
			const req = {
				"Fua_Id": pFua_Id,
				"Examen_Id": pExamen_Id
			};
	  
			this.apiService.setLoader('filtro');
			this.apiService.query('ResultadoLaboratorio/ExiteResultadoLaboratorio', req).subscribe((d) => {
				const result = d.headerResponse.resultResponse;
				console.log('d --- ok', d);
				if (result.Status === 'OK') {
					console.log('retorna', d.bodyResponse);
					resolve(d.bodyResponse);
				} else {
					resolve(false); // Devuelve false en caso de error
				}
			},
			(e) => {
				this.sMensaje = 'Ocurrió un error al realizar la consulta';
				reject(e);
			});
		});
	}
}
