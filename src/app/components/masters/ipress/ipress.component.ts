import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { IpressDto } from '../../../models/ipress';

import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';
 

@Component({
  selector: 'app-ipress',
  templateUrl: './ipress.component.html',
  styleUrls: ['./ipress.component.css']
})
export class IpressComponent implements OnInit {

  /*===========================================================================
  =                                  Variables                              =
  ===========================================================================*/
  formIpress  : UntypedFormGroup;
  ipress      : IpressDto;
  Ipress_Id   : number =0;
  sAccion     : string ='';
  sMensaje    : string = 'No existe data cargada';
 
  usuarioSesion_Id: number =0;
  collectionSize = 0;
 /****************************************************************************/


  constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router) { 
    this.crearFormIpress();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Ipress_Id');

    this.Ipress_Id=parseInt(Id);

      if(this.Ipress_Id==0){
        this.sAccion="Nuevo Registro";

      }else{
        this.sAccion="Editar Registro";
         this.ObtenerIpress(this.Ipress_Id);
      }
      console.log(this.Ipress_Id);
  }

  /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/

  crearFormIpress(){
    
    this.formIpress=this.fb.group({
      Ipress_Id             :[0],
      sIprCodigo            :['',[Validators.required,Validators.minLength(1),Validators.maxLength(8)]],
      sIprNombre    	      :['',Validators.required],
      sIprDisa    	        :['',Validators.required],
      sIprCodigoSis    	    :['',Validators.required],
      sIprUbigeo_Id    	    :['',Validators.required],
      nIprCategoria    	    :['',Validators.required],
      sIprEjecutora    	    :['',Validators.required],
      nIprEstadoIpress   	  :[0 ,Validators.required],
      sIprclas    	        :['',Validators.required],
      nIprEstado            :[1 ,Validators.required]
    });
  }

  ObtenerIpress(Id:number){
    let req = {
      "Id": Id,
    };
    this.apiService.query('Ipress/ObtenerIpressId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){

        let oIpress: any = d.bodyResponse;
        this.ipress = oIpress;
        this.cargarIpress(this.ipress);

        this.collectionSize = d.bodyResponse.totalElements;

        if(oIpress.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{

      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })
  }

  cargarIpress(ipress: IpressDto){

    this.formIpress.setValue({

      Ipress_Id         :ipress.Ipress_Id,
      sIprCodigo        :ipress.sIprCodigo,
      sIprNombre        :ipress.sIprNombre,
      sIprDisa          :ipress.sIprDisa,
      sIprCodigoSis     :ipress.sIprCodigoSis,
      sIprUbigeo_Id     :ipress.sIprUbigeo_Id,
      nIprCategoria     :ipress.nIprCategoria,
      sIprEjecutora     :ipress.sIprEjecutora,
      nIprEstadoIpress  :ipress.nIprEstadoIpress,
      sIprclas          :ipress.sIprclas,
      nIprEstado        :ipress.nIprEstado,
    });

  }

  guardarIpress(){

    let oIpress=this.formIpress.value;

    let prestacion: IpressDto ={
      Ipress_Id         :oIpress.Ipress_Id,
      sIprCodigo        :oIpress.sIprCodigo,
      sIprNombre        :oIpress.sIprNombre,
      sIprDisa          :oIpress.sIprDisa,
      sIprCodigoSis     :oIpress.sIprCodigoSis,
      sIprUbigeo_Id     :oIpress.sIprUbigeo_Id,
      nIprCategoria     :oIpress.nIprCategoria,
      sIprEjecutora     :oIpress.sIprEjecutora,
      nIprEstadoIpress  :oIpress.nIprEstadoIpress=== false ? 0 : 1,
      sIprclas          :oIpress.sIprclas,
      nIprEstado        :oIpress.nIprEstado === false ? 0 : 1,
      nIprUsuario_Id    :this.usuarioSesion_Id
    }

      if(this.formIpress.invalid){
        Object.values( this.formIpress.controls).forEach( control=>{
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
      this.apiService.query('Ipress/Guardar',prestacion).subscribe((d)=>{
        let result = d.headerResponse.resultResponse;
        let usu:IpressDto=d.bodyResponse

        if(result.Status=='OK'){

          Swal.close();

          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text:  'El ipress se ha guardado correctamente',
            showConfirmButton: true,
            // timer: 1500
            //
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            // cancelButtonColor: '#d33',
            confirmButtonText: 'OK.!'
            // cancelButtonText: 'OK.!'

          })
           this.router.navigate(['/ipressconsultar'])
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
    return this.formIpress.get('sIprCodigo').invalid && this.formIpress.get('sIprCodigo').touched
  }
  get validarNombre(){
    return this.formIpress.get('sIprNombre').invalid && this.formIpress.get('sIprNombre').touched
  }

  get validarDisa(){
    return this.formIpress.get('sIprDisa').invalid && this.formIpress.get('sIprDisa').touched
  }
  get validarCodigoSis(){
    return this.formIpress.get('sIprCodigoSis').invalid && this.formIpress.get('sIprCodigoSis').touched
  }

  get validarUbigeo_Id(){
    return this.formIpress.get('sIprUbigeo_Id').invalid && this.formIpress.get('sIprUbigeo_Id').touched
  }
  get validarCategoria(){
    return this.formIpress.get('nIprCategoria').invalid && this.formIpress.get('nIprCategoria').touched
  }

  get validarEjecutora(){
    return this.formIpress.get('sIprEjecutora').invalid && this.formIpress.get('sIprEjecutora').touched
  }
  get validarClas(){
    return this.formIpress.get('sIprclas').invalid && this.formIpress.get('sIprclas').touched
  }


}






