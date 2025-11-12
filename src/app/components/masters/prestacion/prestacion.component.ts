import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { PrestacionDto } from '../../../models/prestacion';

import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-prestacion',
  templateUrl: './prestacion.component.html',
  styleUrls: ['./prestacion.component.css']
})
export class PrestacionComponent implements OnInit {
/*===========================================================================
  =                                  Variables                              =
  ===========================================================================*/
  formPrestacion : UntypedFormGroup;
  prestacion     : PrestacionDto;
  Prestacion_Id  : number =0;
  sAccion        : string ='';
  sMensaje       : string = 'No existe data cargada';
  
  usuarioSesion_Id: number =0;
  collectionSize = 0;
/****************************************************************************/

  constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router) {
    this.crearFormPrestacion();
   }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Prestacion_Id');

    this.Prestacion_Id=parseInt(Id);

      if(this.Prestacion_Id==0){
        this.sAccion="Nuevo Registro";

      }else{
        this.sAccion="Editar Registro";
        this.ObtenerPrestacion(this.Prestacion_Id);
      }

  }

  /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/

  crearFormPrestacion(){

    this.formPrestacion=this.fb.group({
      Prestacion_Id         :[0],
      sPreCodigo            :['',[Validators.required,Validators.minLength(3),Validators.maxLength(10)]],
      sPreDescripcion    	  :['',Validators.required],
      nPreEstado            :[0 ,Validators.required]
    });
  }

  ObtenerPrestacion(Id:number){
    let req = {
      "Id": Id,
    };

    this.apiService.query('Prestacion/ObtenerPrestacionId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){

        let oPrestacion: any = d.bodyResponse;
        this.prestacion = oPrestacion;
        this.cargarPrestacion(this.prestacion);

        this.collectionSize = d.bodyResponse.totalElements;

        if(oPrestacion.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{

      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })
  }

  cargarPrestacion(prestacion: PrestacionDto){
    this.formPrestacion.setValue({
      Prestacion_Id         :prestacion.Prestacion_Id,
      sPreCodigo            :prestacion.sPreCodigo,
      sPreDescripcion    	  :prestacion.sPreDescripcion,
      nPreEstado            :prestacion.nPreEstado
    });

  }

  guardarPrestacion(){
    let oPres=this.formPrestacion.value;

    let prestacion: PrestacionDto ={

      Prestacion_Id         :oPres.Prestacion_Id,
      sPreCodigo            :oPres.sPreCodigo,
      sPreDescripcion    	  :oPres.sPreDescripcion,
      nPreUsuario_Id        :this.usuarioSesion_Id,
      nPreEstado            :oPres.nMedEstado === false ? 0 : 1
    }

      if(this.formPrestacion.invalid){
        Object.values( this.formPrestacion.controls).forEach( control=>{
          control.markAsTouched();
        });
        return;
      }


      Swal.fire({
        allowOutsideClick:true,
        // title: 'info',
        text: 'Espere porfavor...',
        // icon: 'info'

      })
      Swal.showLoading();
      this.apiService.query('Prestacion/Guardar',prestacion).subscribe((d)=>{
        let result = d.headerResponse.resultResponse;
        let usu:PrestacionDto=d.bodyResponse

        if(result.Status=='OK'){

          Swal.close();

          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text:  'La prestacion se ha guardado correctamente',
            showConfirmButton: true,
            // timer: 1500
            //
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            // cancelButtonColor: '#d33',
            confirmButtonText: 'OK.!'
            // cancelButtonText: 'OK.!'

          })
           this.router.navigate(['/prestacionconsultar'])
        }else{

          Swal.fire({
            title: 'Error..!',
            text: result.Description,
            // icon: 'warning',
            icon: 'error',
            showConfirmButton: false,
            showCancelButton: true,
            //confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            // confirmButtonText: 'OK.!'
            cancelButtonText: 'OK.!'
          })

        }
      },
      (e)=>{
        // this.setComplete('FUA1');
        // this.api.remLoader('fua_full');
      })
  }

  /*===========================================================================
  =                                Validaciones                               =
  ============================================================================*/
  get validarCodigo(){
    return this.formPrestacion.get('sPreCodigo').invalid && this.formPrestacion.get('sPreCodigo').touched
  }
  get validarDescricion(){
    return this.formPrestacion.get('sPreDescripcion').invalid && this.formPrestacion.get('sPreDescripcion').touched
  }

}
