import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { ProcedimientoDto } from '../../../models/procedimiento';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-procedimiento',
  templateUrl: './procedimiento.component.html',
  styleUrls: ['./procedimiento.component.css']
})
export class ProcedimientoComponent implements OnInit {

  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
  formProcedimiento : UntypedFormGroup;
  procedimiento     : ProcedimientoDto;
  procedimiento_Id  : number =0;
  nEstado           : boolean=false;
  sAccion           : string ='';
  sMensaje          : string = 'No existe data cargada';
  /**************************************************************************/
  usuarioSesion_Id: number =0;
  collectionSize = 0;

  constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router) { 
    this.crearFormProcedimiento();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));    
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Procedimiento_Id'); 
    this.procedimiento_Id=parseInt(Id);

      if(this.procedimiento_Id==0){
        this.sAccion="Nuevo Registro"; 

      }else{
        this.sAccion="Editar Registro";
        this.ObtenerProcedimiento(this.procedimiento_Id); 
      }
  }
 /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/

 

  crearFormProcedimiento(){
    this.formProcedimiento=this.fb.group({
      Procedimiento_Id      :[0],  
      sPrcCodigo            :['',[Validators.required,Validators.minLength(1)]],  
      sPrcNombre    	      :['',Validators.required],
      Prc_V_CodGru	        :['',Validators.required],
      Prc_V_CodSub          :['',Validators.required],

      nPrcUsuario_Id        :[0,Validators.required],
      nPrcEstado            :[0,Validators.required],

    });
  }

  ObtenerProcedimiento(Id:number){
    let req = {
      "Id": Id,
    };
    this.apiService.query('Procedimiento/ObtenerProcedimientoId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){

        let oProcedimiento: any = d.bodyResponse;
        this.procedimiento = oProcedimiento;
                console.log(this.procedimiento ,'this.procedimiento--- ');
         this.cargarProcedimiento(this.procedimiento);

        this.collectionSize = d.bodyResponse.totalElements;
  
        if(oProcedimiento.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{

      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })  
  }    

  cargarProcedimiento(procedimiento: ProcedimientoDto){

    this.formProcedimiento.setValue({
      Procedimiento_Id      :procedimiento.Procedimiento_Id,  
      sPrcCodigo            :procedimiento.sPrcCodigo??0,  
      sPrcNombre    	      :procedimiento.sPrcNombre,

      Prc_V_CodGru	        :procedimiento.Prc_V_CodGru,
      Prc_V_CodSub          :procedimiento.Prc_V_CodSub,

      nPrcUsuario_Id        :this.usuarioSesion_Id,
      nPrcEstado            :procedimiento.nPrcEstado
    });

  }         

  guardarProcedimiento(){
    console.log('guardar');
    let oPro=this.formProcedimiento.value
 
    
    let oProcedimiento: ProcedimientoDto ={

       Procedimiento_Id      :oPro.Procedimiento_Id
      ,sPrcCodigo            :oPro.sPrcCodigo  
      ,sPrcNombre    	       :oPro.sPrcNombre

      ,Prc_V_CodGru	         :oPro.Prc_V_CodGru
      ,Prc_V_CodSub          :oPro.Prc_V_CodSub

      ,nPrcUsuario_Id        :oPro.nPrcUsuario_Id
      ,nPrcEstado            :oPro.nPrcEstado === false ? 0 : 1      
    }
   
    console.log(oProcedimiento,'oProcedimiento');

      if(this.formProcedimiento.invalid){
        Object.values( this.formProcedimiento.controls).forEach( control=>{
          control.markAsTouched();
        });
        return;
      }

     
      Swal.fire({
        allowOutsideClick:true,
        // title: 'Espere porfavor...!',
         text: 'Espere porfavor...',
        // icon: 'info'
     
      })
      Swal.showLoading();
      this.apiService.query('Procedimiento/Guardar',oProcedimiento).subscribe((d)=>{

        console.log('[usuarioD] data response',oProcedimiento);
        let result = d.headerResponse.resultResponse;
        console.log('data response **',d.bodyResponse);
        let pro:ProcedimientoDto=d.bodyResponse

        if(result.Status=='OK'){         

          Swal.close();

          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text:  'El procedimiento se ha guardado correctamente',
            showConfirmButton: true,
            // timer: 1500
            //
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            // cancelButtonColor: '#d33',
            confirmButtonText: 'OK.!'
            // cancelButtonText: 'OK.!'

          })
           this.router.navigate(['/procedimientoconsultar'])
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
  ===========================================================================*/
  get validarCodigo(){
    return this.formProcedimiento.get('sPrcCodigo').invalid && this.formProcedimiento.get('sPrcCodigo').touched
  }
  get validarNombre(){
    return this.formProcedimiento.get('sPrcNombre').invalid && this.formProcedimiento.get('sPrcNombre').touched
  }
  get validarCodGru(){
    return this.formProcedimiento.get('Prc_V_CodGru').invalid && this.formProcedimiento.get('Prc_V_CodGru').touched
  }
  get validarCodSub(){
    return this.formProcedimiento.get('Prc_V_CodSub').invalid && this.formProcedimiento.get('Prc_V_CodSub').touched
  }

}
