import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { NgbCalendar, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CustomDateFormatService } from '../../../services/custom-date-format.service';
import { ApiService } from '../../../services/api.service';
import { DataListService } from '../../../services/data-list.service';
import { UserService } from '../../../services/user.service';
import { FuaItemDTO } from '../../../models/fua-item-dto';
import { eServiceStatus } from '../../../models/api-response';
import { ToastService } from '../../../services/toast.service';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-fua-sin-procedimientos',
  templateUrl: './fua-sin-procedimientos.component.html',
  styleUrls: ['./fua-sin-procedimientos.component.css']
})
export class FuaSinProcedimientosComponent implements OnInit, AfterViewInit {
	sBusqueda = new UntypedFormControl('');
	fuaListMessage: string = 'No existe data cargada';

	filterFua = '';

	fuaList: any[] = [];
	loading = false;

	page = 1;
	pageSize = 10;
	collectionSize = 0;

	dFechaIni = new UntypedFormControl('');
	dFechaFin = new UntypedFormControl('');
	mostrarAnulados = new UntypedFormControl(false);

	constructor(public api: ApiService,
					private dt: NgbCalendar,
					private custom: CustomDateFormatService,
					private cdRef: ChangeDetectorRef,
					private dataList: DataListService,
					private usersrv: UserService,
					private modal: NgbModal,
					private toastr: ToastService,
					private router: Router) {
		this.dFechaIni = new UntypedFormControl(new Date().toISOString().split('T')[0]);
		this.dFechaFin = new UntypedFormControl(new Date().toISOString().substring(0, 10));

		this.dFechaIni.valueChanges.subscribe(value => { console.log(value); });
		this.dFechaFin.valueChanges.subscribe(value => { console.log(value); });
	}

	ngOnInit(): void {
		this.buscarFuaSinProcedimientos();
	}

	ngAfterViewInit() {

	}

	editarExamen(idExamen: number)
	{
		this.router.navigate(['/procedimientolaboratorio', idExamen]);
	}

	buscarFuaSinProcedimientos() {
		console.log(this.sBusqueda.value, 'buscador FUA sin exámenes configurados ==================================>');
		const valorInput = this.sBusqueda.value;
		console.log('Valor del input:', valorInput);

		let req = {
			"FechaInicio": this.dFechaIni.value,
			"FechaFin": this.dFechaFin.value,
			"IdIpress": +this.dataList.getCurrentIpress(),
			"Estado": (!this.mostrarAnulados.value) ? 1 : -1,
			"pageNumber": this.page,
			"pageSize": this.pageSize
		};

		console.log(req, 'data FUA sin exámenes configurados =========>');
		this.fuaList = [];
		this.loading = true;

		this.api.query('ProcedimientoLaboratorio/BuscarProcedimientosLaboratorio', req).subscribe((d) => {
			let result = d.headerResponse.resultResponse;
			console.log(result);

			if (result.Status == eServiceStatus.OK && d.bodyResponse!=null) {
				let data: any[] = d.bodyResponse.content;
				console.log('data--------------->', data);
				console.log('d.bodyResponse.content--------------->', d.bodyResponse.content);
				console.log('d.bodyResponse--------------->', d.bodyResponse);

				this.fuaList = data;

				if (this.fuaList.length === 0) {
					this.loading = false;
					this.fuaListMessage = `No existen FUAs entre las fechas seleccionadas`;
					return;
				}

				this.collectionSize = d.bodyResponse.totalElements;

				this.loading = false;

			} else {
				this.loading = false;
				this.toastr.fail(result.Status, result.Description);
			}
		},(e) => {
			this.loading = false;
			this.fuaListMessage = 'Ocurrió un error al realizar la consulta de FUAs sin procedimientos';
		})
	}

	onChange() {
		this.buscarFuaSinProcedimientos();
	}

	verEnvio(fua: any) {
		console.log('verEnvio - FUA seleccionada (sin exámenes configurados):', fua);

		let procedimientoId = null;
		if (fua.Fua3 && fua.Fua3.length > 0) {
			for (const diagnostico of fua.Fua3) {
				if (diagnostico.LstDiagnostico_Procedimiento && diagnostico.LstDiagnostico_Procedimiento.length > 0) {
					procedimientoId = diagnostico.LstDiagnostico_Procedimiento[0].Procedimiento_Id;
					break;
				}
			}
		}

		const obIDs = {
			Fua_Id: fua.Fua_Id,
			Procedimiento_Id: procedimientoId
		};

		console.log("Valor de obIDs:", obIDs);
		this.api.oClase = obIDs;
	}

	async verificarProcedimientoTieneExamenConfiguradoAsync(procedimientoId: number): Promise<boolean> {
		console.log(`Verificando si procedimiento ${procedimientoId} tiene examen configurado`);

		return new Promise((resolve) => {
			let req = {
				"Estado": 1
		};

		console.log(`Request para obtener lista de exámenes configurados:`, req);

		this.api.query('Examen/GetDataSelect', req).subscribe((d) => {
			console.log(`Respuesta lista de exámenes:`, d);

			let result = d.headerResponse.resultResponse;
			if (result.Status === eServiceStatus.OK) {
				let examenes = d.bodyResponse || [];
				console.log(`Exámenes configurados encontrados:`, examenes);

				const procedimientoIdStr = procedimientoId.toString();
				const examenEncontrado = examenes.find(examen => examen.viewValue2 === procedimientoIdStr);

				const tieneExamenConfigurado = !!examenEncontrado;
				console.log(`Procedimiento ${procedimientoId} tiene examen configurado: ${tieneExamenConfigurado}`, examenEncontrado);
				resolve(tieneExamenConfigurado);
			} else {
				console.log(`Error en consulta de exámenes configurados:`, result);
				resolve(false);
			}
		}, (error) => {
			console.log(`Error al consultar exámenes configurados:`, error);
			resolve(false);
		});
    });
  }
}
