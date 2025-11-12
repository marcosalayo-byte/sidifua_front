import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Examen, ExamenCampo, ExamenCampoDto, ExamenDto, ExamenDtoApi } from '../../../models/examen';
import { ProcedimientoDto } from '../../../models/procedimiento';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import Swal from 'sweetalert2';
import { ToastService } from '../../../services/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmacionComponent } from './../../../modals/general/confirmacion/confirmacion.component';
@Component({
  selector: 'app-examen',
  templateUrl: './examen.component.html',
  styleUrls: ['./examen.component.css']
})
export class ExamenComponent implements OnInit  {

  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
  formExamen        : UntypedFormGroup;
  examen            : Examen;
  lstProcedimiento  : ProcedimientoDto[];
  lstProc           : ExamenDtoApi[];

  examen_Id         : number =0;
  nExamenCampo      : number =0;
  procedimiento_Id  : number =0;
  sAccion           : string ='';
  sAccionExamenCampo: string ='';
  sMensaje          : string = 'No existe data cargada';

  collectionSize            = 0;

  formExamenCampo   : UntypedFormGroup;
  lstExamenCampo    : ExamenCampo[];
  oExamenCampo      : ExamenCampo;

  nEsNuevo          : number=0;
  oProcedimiento    : ProcedimientoDto;





  nTitulo   :boolean=false;
  nTexto    :boolean=false;
  nNumerico :boolean=false;
  nDecimal  :boolean=false;
  nOpcion   :boolean=false;
  /***************************************************************************/
  usuarioSesion_Id: number =0;

  // apartado visible nuevo examen
  visible: boolean = false


// Lista filtrada que se muestra en el select
procedimientosFiltrados: any[] = [];

  constructor(private fb:UntypedFormBuilder, private route:ActivatedRoute, private apiService: ApiService,private toastr: ToastService,private router: Router,
    private modal: NgbModal
  ) {
  // constructor(private fb:UntypedFormBuilder, private route:ActivatedRoute, private apiService: ApiService,private toastr: ToastService,private router: Router) {

    this.crearFormExamen();
    this.crearFormExamenCampo();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;
  // Al inicio, mostrar todos
    this.procedimientosFiltrados = this.resultadosProcedimientos;

    // Suscribirse a cambios en los parámetros de la ruta
    this.route.paramMap.subscribe(params => {
      const Id = params.get('Examen_Id');
      this.examen_Id = parseInt(Id);

      if(this.examen_Id == 0){
        this.nEsNuevo = 1;
        this.sAccion = "Nuevo Registro";
        this.crearFormExamen(); // Resetear formulario para nuevo examen
      } else {
        this.nEsNuevo = 0;
        this.sAccion = "Editar Registro";
        this.ObtenerExamen(this.examen_Id);
      }
    });

  }

  /*===========================================================================
  =                                Validaciones                               =
  ============================================================================*/
  get validarCodigo(){
    return this.formExamen.get('sExaCodigo').invalid && this.formExamen.get('sExaCodigo').touched
  }
  get validarNombre(){
    return this.formExamen.get('sExaNombre').invalid && this.formExamen.get('sExaNombre').touched
  }
  get validarDescripcion(){
    return this.formExamen.get('sExaDescripcion').invalid && this.formExamen.get('sExaDescripcion').touched
  }


   get validarNombreExamenCampo(){
    return this.formExamenCampo.get('sExaCamNombre').invalid && this.formExamenCampo.get('sExaCamNombre').touched
  }
  /*============================================================================
  =                                 Metodos Examen                             =
  ============================================================================*/


  /*--------------------------------- Examen -----------------------------------*/

  crearFormExamen(){
    this.formExamen = this.fb.group({
      Examen_Id        : [0],
      Procedimiento_Id : ['', [Validators.required, Validators.min(1)]],
      sPrcNombre       : [''],
      sExaCodigo       : ['', Validators.required],
      sExaNombre       : ['', Validators.required],
      sExaDescripcion  : ['', Validators.required],
      nExaEstado       : [false, Validators.required],  // Cambiado a boolean
      // nExaUsuario_Id   : [0, Validators.required],
    });
  }


  ObtenerExamen(id: number) {
  console.log('id obtener', id);

  this.apiService.query('Examen/ObtenerExamenId', { id }).subscribe(
    (d) => {
      if (d.headerResponse.resultResponse.Status === eServiceStatus.OK) {
        let oExamen: any = d.bodyResponse;
        this.examen = oExamen[0];

        // Convierte nExaEstado a boolean si es necesario
        if (typeof this.examen.nExaEstado === 'number') {
          //this.examen.nExaEstado = this.examen.nExaEstado === 1;
        }

        console.log(this.examen);
        // this.ObtenerProcedimiento(this.examen.Procedimiento_Id);
        this.cargarExamen(this.examen);

        this.filtrarExamenCampo(this.examen.Examen_Id);
      }
    },
    (e) => {
      this.apiService.remLoader('buscar');
      console.error('Error al obtener examen', e);
    }
  );
  }

  cargarExamen(examen: Examen) {
    this.formExamen.patchValue({
      Examen_Id: examen.Examen_Id,
      Procedimiento_Id: examen.Procedimiento_Id,
      sPrcNombre: examen.sPrcNombre, // <-- Aquí se asigna el nombre
      sExaCodigo: examen.sExaCodigo,
      sExaNombre: examen.sExaNombre,
      sExaDescripcion: examen.sExaDescripcion,
      nExaEstado: examen.nExaEstado,
    });
  }


  ObtenerProcedimiento(id: number) {
    console.log('id obtener', id);

    this.apiService.query('Procedimiento/ObtenerProcedimientoId', { id }).subscribe(
      (d) => {
        if (d.headerResponse.resultResponse.Status === eServiceStatus.OK) {
          let oProcedimiento: any = d.bodyResponse;
          this.oProcedimiento = oProcedimiento;

          // Convierte nExaEstado a boolean si es necesario

          console.log(this.oProcedimiento);

          // this.filtrarExamenCampo(this.examen.Examen_Id);
        }
      },
      (e) => {
        this.apiService.remLoader('buscar');
        console.error('Error al obtener procedimiento', e);
      }
    );
  }

  guardarExamen() {
    // Primero validar formulario
    if (this.formExamen.invalid) {
      Object.values(this.formExamen.controls).forEach(control => {
        control.markAsTouched();
      });
      return; // Salimos si no es válido
    }

    // Obtener datos del formulario
    const oExamem = this.formExamen.value;

    // Construir objeto examen para enviar
    const examen: Examen = {
      Examen_Id: oExamem.Examen_Id,
      Procedimiento_Id: oExamem.Procedimiento_Id,
      sPrcNombre :oExamem.sPrcNombre,
      sExaCodigo: oExamem.sExaCodigo,
      sExaNombre: oExamem.sExaNombre,
      sExaDescripcion: oExamem.sExaDescripcion,
      nExaEstado: oExamem.nExaEstado === false ? 0 : 1,
      nExaUsuario_Id: this.usuarioSesion_Id,
    };

    // Mostrar alerta de carga
    Swal.fire({
      allowOutsideClick: false,
      text: 'Espere por favor...',
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Llamada al API
    this.apiService.query('Examen/GuardarExamen', examen).subscribe({
      next: (d) => {
        Swal.close();

        const result = d.headerResponse.resultResponse;

        if (result.Status === 'OK') {


          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text: 'El Examen se ha guardado correctamente',
            confirmButtonColor: '#3085d6',
            confirmButtonText: 'OK'
          }).then(() => {

            if (this.nEsNuevo == 1) {
              // Usaremos el ID devuelto por el API
              const nuevoId = d.bodyResponse?.Examen_Id || d.bodyResponse?.id || d.bodyResponse;
              if (nuevoId && typeof nuevoId === 'number') {
                this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
                  this.router.navigate(['/examen', nuevoId]);
                });
                //console.log("Navegando a examen con ID:", nuevoId);
              }
            }

          });
        } else {
          Swal.fire({
            title: 'Error..!',
            text: result.Description,
            icon: 'error',
            confirmButtonColor: '#d33',
            confirmButtonText: 'OK'
          }).then(() => {

        });
        }
      },
      error: (e) => {
        Swal.close();
        Swal.fire({
          title: 'Error de conexión',
          text: 'No se pudo guardar el examen. Intente nuevamente.',
          icon: 'error',
          confirmButtonColor: '#d33',
          confirmButtonText: 'OK'
        });
        console.error(e);
      }
    })
  }


/*---------------------------------   Examen Campo Tabla   -------------------------------*/

/*Boton Nuevo*/
nuevoExamenCampo(){

  console.log('Resetear todos los valores menos Examen_Id',this.examen_Id);
  this.sAccionExamenCampo='Nuevo Registro Examen Campo';
  this.visible = true;
  this.crearFormExamenCampo();
  this.formExamen.enable();
  this.nExamenCampo=1;
}
/*Boton Editar*/
onChangeExamen(examenCampo: any) {
  this.sAccionExamenCampo='Editar Examen Campo';
  this.visible = true;
  this.oExamenCampo=examenCampo
  this.formExamen.enable();
  this.nExamenCampo=1;

  console.log("Objeto recibido:", this.oExamenCampo);

    this.formExamenCampo.patchValue({
        ExamenCampo_Id: examenCampo.ExamenCampo_Id ?? 0,
        Examen_Id: examenCampo.Examen_Id ?? 0,
        sExaCamNombre: examenCampo.sExaCamNombre ?? '',
        nExaCamEsNumerico: examenCampo.nExaCamEsNumerico ? 1 : 0, // 🔹 Conversión
        sExaCamValor: examenCampo.sExaCamValor ?? 'init',
        nExaCamTipo: examenCampo.nExaCamTipo ?? 0,
        nExaCamOrden: examenCampo.nExaCamOrden ?? 0,
        sExaCamUnidad: examenCampo.sExaCamUnidad ?? '',
        sExaCamRango: examenCampo.sExaCamRango ?? '',
        sExaCamDescricion: examenCampo.sExaCamDescricion ?? '',
        sExaCamMetodoEnsayo: examenCampo.sExaCamMetodoEnsayo ?? '',
        nExaCamEstado: examenCampo.nExaCamEstado ? 1 : 0 // 🔹 Conversión también aquí si es boolean
    });
}

/*--------------------------------- Examen Campo Mantenedor-------------------------------*/

  filtrarExamenCampo(ExamenId : number){

      let req = {
        "ExamenCampo_Id": 0,
        "Examen_Id": ExamenId,
        "nExaCamEstado": -1
      };


      // this.apiService.setLoader('filtro');
      this.apiService.query('ExamenCampo/ConsultarExamenCampo',req).subscribe((d)=>{
        // this.apiService.remLoader('filtro');
        let result = d.headerResponse.resultResponse;
        if(result.Status=='OK'){
          let list: any[] = d.bodyResponse;

          this.lstExamenCampo = list;

          this.collectionSize = d.bodyResponse.totalElements;

            console.log('ver lstExamenCampo',this.lstExamenCampo);
            // if(list.length==0){
            //   this.sMensaje = 'No existen datos del procedimiento';
            // }

        }else{
          this.toastr.fail(result.Status,result.Description);
         }
      },
      (e)=>{
        this.sMensaje = 'Ocurrio un error al realizar la consulta';
        this.apiService.remLoader('filtro');
      })
  }

  crearFormExamenCampo(){

    this.formExamenCampo=this.fb.group({
      ExamenCampo_Id        :[0],
      Examen_Id             :[this.examen_Id === 0 ? 0 : this.examen_Id],//[0],
      sExaCamNombre         :['',Validators.required],
      nExaCamEsNumerico     :[false],
      sExaCamValor          :[''],
      nExaCamTipo           :[0],
      sExaCamTipo           :[''],

      nExaCamOrden          :[0],
      sExaCamUnidad         :[''],
      sExaCamRango          :[''],
      sExaCamDescricion     :[''],
      sExaCamMetodoEnsayo   :[''],
      nExaCamEstado         :[0],

    });
  }

  onChkEsNumericoChange(){
    const sExaCamValorControl = this.formExamenCampo.get('sExaCamValor');

    if ( sExaCamValorControl) {
        // Obtener el valor inicial del select (por ejemplo, 'title')
        const valorInicial = 'init';

        // Establecer el valor del select según el estado del checkbox
        sExaCamValorControl.setValue(valorInicial);
        this.formExamenCampo.get('nExaCamTipo').setValue(5);
    }
  }
  onValorCampoChange(){
    const sExaCamValorControl = this.formExamenCampo.get('sExaCamValor');
    const nExaCamTipoControl  = this.formExamenCampo.get('nExaCamTipo');
    this.formExamenCampo.get('nExaCamTipo').setValue(5);
        console.log('sExaCamValorControl',sExaCamValorControl.value);

        switch(sExaCamValorControl.value){
          case 'title':

            this.nTitulo    =false;
            this.nTexto     =false;
            this.nNumerico  =true;
            this.nDecimal   =true;
            this.nOpcion    =true;
            break;
          break;
          case 'text':
            this.nTitulo    =false;
            this.nTexto     =false;
            this.nNumerico  =true;
            this.nDecimal   =true;
            this.nOpcion    =true;
            break;
          case 'number':
            this.nTitulo    =true;
            this.nTexto     =true;
            this.nNumerico  =false;
            this.nDecimal   =false;
            this.nOpcion    =true;
            break;
          case 'option':
            this.nTitulo    =true;
            this.nTexto     =true;
            this.nNumerico  =true;
            this.nDecimal   =true;
            this.nOpcion    =false;
              break;
        }
  }

  //guardar examen campo


  guardarExamenCampo() {

    // Validar formulario
    // if (this.formExamenCampo.invalid) {
    //   Object.values(this.formExamenCampo.controls).forEach(control => {
    //     control.markAsTouched();
    //   });
    //   return; // Salimos si hay errores
    // }

    const oExamenCampo = this.formExamenCampo.value;
    const examenCampo: ExamenCampo = {
      ExamenCampo_Id    : oExamenCampo.ExamenCampo_Id,
      Examen_Id         : oExamenCampo.Examen_Id,
      sExaCamNombre     : oExamenCampo.sExaCamNombre,
      nExaCamEsNumerico : oExamenCampo.nExaCamEsNumerico === false ? false : true,
      sExaCamValor      : oExamenCampo.sExaCamValor,
      nExaCamTipo       : +oExamenCampo.nExaCamTipo,
      sExaCamTipo       : oExamenCampo.sExaCamTipo,
      nExaCamOrden      : oExamenCampo.nExaCamOrden,
      sExaCamUnidad     : oExamenCampo.sExaCamUnidad,
      sExaCamRango      : oExamenCampo.sExaCamRango,
      sExaCamDescricion : oExamenCampo.sExaCamDescricion,
      sExaCamMetodoEnsayo: oExamenCampo.sExaCamMetodoEnsayo,
      nExaCamEstado     : oExamenCampo.nExaCamEstado === false ? 0 : 1,
      nExaCamUsuario_Id : this.usuarioSesion_Id
    //   "ExamenCampo_Id": 0,
    // "Examen_Id": 2043,
    // "sExaCamNombre": "dddd",
    // "nExaCamEsNumerico": true,
    // "sExaCamValor": "dddd",
    // "nExaCamTipo": 0,
    // "sExaCamTipo": "dddd",
    // "nExaCamOrden": 0,
    // "sExaCamUnidad": "dddd",
    // "sExaCamRango": "dddd",
    // "sExaCamDescricion": "ddd",
    // "sExaCamMetodoEnsayo": "ddd",
    // "nExaCamEstado": 1,
    // "nExaCamUsuario_Id": 1
    };

    // Mostrar alerta de carga
    Swal.fire({
      allowOutsideClick: false,
      text: 'Espere por favor...',
      didOpen: () => {
        Swal.showLoading();
      }
    });

	console.log('EL VALOR DE examenCampo para gurdar', examenCampo);

    // Llamada al API /api/v1/ExamenCampo/Guardarexamencampo
    this.apiService.query('ExamenCampo/GuardarExamenCampo',  examenCampo ).subscribe({
      next: (d) => {
        Swal.close();

        const result = d.headerResponse.resultResponse;

        if (result.Status === eServiceStatus.OK) {
          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text: 'El Examen Campo se ha guardado correctamente',
            confirmButtonColor: '#3085d6',
            confirmButtonText: 'OK'
          }).then(() => {
            this.formExamenCampo.reset();
            this.crearFormExamenCampo();
            this.visible = false;
            this.nExamenCampo = 0;
            if (this.nEsNuevo == 1) {
               this.router.navigate(['/examencampoconsultar']);
            }
          });
        } else {
          Swal.fire({
            title: 'Error..!',
            text: result.Description,
            icon: 'error',
            confirmButtonColor: '#d33',
            confirmButtonText: 'OK'
          });
        }
        this.filtrarExamenCampo(this.examen_Id);

      },
      error: (e) => {
        Swal.close();
        Swal.fire({
          title: 'Error de conexión',
          text: 'No se pudo guardar el Examen Campo. Intente nuevamente.',
          icon: 'error',
          confirmButtonColor: '#d33',
          confirmButtonText: 'OK'
        });
        console.error(e);
        this.formExamenCampo.reset();
        this.crearFormExamenCampo();
        this.nExamenCampo = 0;
      }
    });
  }

  //fin guardar



// DD
  resultadosProcedimientos: any[] = [];
  mostrarLista = false;

  onBuscarProcedimiento(event: any) {
    const texto = event.target.value.trim();
    let req
    if (texto.length >= 2) { // buscamos solo si hay 2 o más caracteres
      if(!isNaN(Number(texto))){
      req  = {
            "Procedimiento_Id": 0,
            "sPrcCodigo": texto,
            "sPrcNombre": "",
            "nPrcEstado": 1,
            "sPrcComodin": "",
            "sortOrder": "DESC",
            "pageNumber": 1,
            "pageSize": 10
          };
      }else{
        req  = {
            "Procedimiento_Id": 0,
            "sPrcCodigo": "",
            "sPrcNombre": texto,
            "nPrcEstado": 1,
            "sPrcComodin": "",
            "sortOrder": "DESC",
            "pageNumber": 1,
            "pageSize": 10
          };
      }


      this.apiService.query('Procedimiento/ConsultarFiltroProcedimiento', req).subscribe((d) => {
        let result = d.headerResponse.resultResponse;
        if (result.Status === 'OK') {
          this.resultadosProcedimientos = d.bodyResponse.content || [];
          this.mostrarLista = this.resultadosProcedimientos.length > 0;
          console.log(this.resultadosProcedimientos)
           //const valor = event.target.value.toLowerCase();
           //Despegable
          this.procedimientosFiltrados = this.resultadosProcedimientos
        } else {
          this.resultadosProcedimientos = [];
          this.mostrarLista = false;
          console.log( this.resultadosProcedimientos);
        }
      });
    } else {
      this.resultadosProcedimientos = [];
      this.mostrarLista = false;
    }
  }

  seleccionarProcedimiento(proc: any) {
    this.formExamen.patchValue({
      Procedimiento_Id: proc.Procedimiento_Id,
      sPrcNombre: proc.sPrcNombre

    });
    console.log(this.formExamen.get('Procedimiento_Id')?.value);
    this.mostrarLista = false;
  }

  // Metodos elimiar campos examnen

  confirmarEliminar(examen: ExamenDto){
      const modal = this.modal.open(ConfirmacionComponent);
      modal.componentInstance.description = `Seguro que desea eliminar el exámen de campo? ${examen.Examen_Id} y todas sus dependencias?`;
      modal.result
      .then((confirm: boolean)=>{
        if(confirm){
          this.Eliminar(examen.Examen_Id);
        }
      })
    }


	Eliminar(Examen_Id: number){
    console.log("Eliminando Examen..", Examen_Id);
		let req = {
			"Id": Examen_Id
		}
     
		this.apiService.query('ExamenCampo/EliminarExamenCampo', req).subscribe((d)=>{
			let result = d.headerResponse.resultResponse;
			if(result.Status==eServiceStatus.OK){
				// this.lstMedicamento = this.lstMedicamento.filter((i)=>i.Medicamento_Id!==Medicamento_Id);
				this.lstExamenCampo = this.lstExamenCampo.filter((o)=>o.Examen_Id!==Examen_Id);
				this.toastr.success(result.Description);
        // 🔹 Recargar la ruta tmb en caso no actulice el listado
        //this.router.navigate([this.router.url]);
			}else{
				this.toastr.fail(result.Status,result.Description);
			}
		})
	}
  // fin
// JDJD


}
