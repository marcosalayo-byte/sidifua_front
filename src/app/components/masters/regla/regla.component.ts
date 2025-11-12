import { Component, OnInit } from '@angular/core';
import { ReglaDto } from '../../../models/reglaDto';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-regla',
  templateUrl: './regla.component.html',
  styleUrls: ['./regla.component.css']
})
export class ReglaComponent implements OnInit {

  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
  formRegla       : UntypedFormGroup;
  regla           : ReglaDto;
  regla_Id        : number =0;
  nEstado         : boolean=false;
  sAccion         : string ='';
  sMensaje        : string = 'No existe data cargada';
  /**************************************************************************/
   usuarioSesion_Id: number =0;
   collectionSize = 0;

  constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router) {
    this.crearFormRegla();
   }

  ngOnInit(): void {

    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Regla_Id');  
    this.regla_Id=parseInt(Id);

    console.log(this.regla_Id,'regla_Id');


      if(this.regla_Id==0){
        this.sAccion="Nuevo Registro"; 

      }else{
        this.sAccion="Editar Registro";
        this.ObtenerRegla(this.regla_Id); 
      }
  }

  /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/
 

  crearFormRegla(){

    this.formRegla=this.fb.group({
      Regla_Id              :[0],  
      sRegCategoria         :['',[Validators.required,Validators.maxLength(2)]],  
      sRegCodigo    	      :['',Validators.required],
      sRegDenominacion      :['',Validators.required],
      sRegTipo              :['',[Validators.required,this.validatoTipo]],  
      nRegUsuario_Id        :[0 ,Validators.required],
      nRegEstado            :[0 ,Validators.required],
    });

  }


  ObtenerRegla(Id:number){
    let req = {
      "Id": Id,
    };
   
    this.apiService.query('ReglaConsistencia/ObtenerReglaConsistenciaId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){

        let oRegla: any = d.bodyResponse;
        console.log(oRegla,'oRegla..');
        this.regla = oRegla;
                
         this.cargarRegla(this.regla);

        this.collectionSize = d.bodyResponse.totalElements;
  
        if(oRegla.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{

      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })  
  }

  cargarRegla(regla: ReglaDto){
    this.formRegla.setValue({
      Regla_Id              :regla.Regla_Id,  
      sRegCategoria         :regla.sRegCategoria,  
      sRegCodigo    	      :regla.sRegCodigo,
      sRegDenominacion      :regla.sRegDenominacion,
      sRegTipo              :regla.sRegTipo, 
      nRegUsuario_Id        :regla.nRegUsuario_Id,
      nRegEstado            :regla.nRegEstado

    });

  }

  guardarRegla(){
    
    let oRegla=this.formRegla.value; 
    
    let regla: ReglaDto ={

       Regla_Id            :oRegla.Regla_Id
      ,sRegCategoria       :oRegla.sRegCategoria
      ,sRegCodigo          :oRegla.sRegCodigo
      ,sRegDenominacion    :oRegla.sRegDenominacion
      ,sRegTipo            :oRegla.sRegTipo

      ,nRegUsuario_Id      :this.usuarioSesion_Id
      ,nRegEstado          :oRegla.nRegEstado === false ? 0 : 1        
    }

    if(this.formRegla.invalid){
      Object.values( this.formRegla.controls).forEach( control=>{
        control.markAsTouched();
      });
      return;
    }

    console.log(regla,'guardar');
    Swal.fire({
      allowOutsideClick:true,
      // title: 'info',
      text: 'Espere porfavor...',
      // icon: 'info'
   
    })
    Swal.showLoading();
    this.apiService.query('ReglaConsistencia/Guardar',regla).subscribe((d)=>{

      let result = d.headerResponse.resultResponse;
      let oRegla:ReglaDto=d.bodyResponse

      if(result.Status=='OK'){         

        Swal.close();

        Swal.fire({
          icon: 'success',
          title: 'Proceso',
          text:  'La regla de consistencia se ha guardado correctamente',
          showConfirmButton: true,
          // timer: 1500
          //
          showCancelButton: false,
          confirmButtonColor: '#3085d6',
          // cancelButtonColor: '#d33',
          confirmButtonText: 'OK.!'
          // cancelButtonText: 'OK.!'

        })
         this.router.navigate(['/reglaconsultar'])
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
  get validarCategoria(){
    return this.formRegla.get('sRegCategoria').invalid && this.formRegla.get('sRegCategoria').touched
  }
  get validarCodigo(){
    return this.formRegla.get('sRegCodigo').invalid && this.formRegla.get('sRegCodigo').touched
  }
  get validarDenominacion(){
    return this.formRegla.get('sRegDenominacion').invalid && this.formRegla.get('sRegDenominacion').touched
  }
  get validarTipo(){
    return this.formRegla.get('sRegTipo').invalid && this.formRegla.get('sRegTipo').touched 
  }

  // Validador personalizado para validar que el valor seleccionado no sea 'S'
  validatoTipo(control) {
    if (control.value === 'S') {
      return {
        tipoInvalido: true
      };
    }
    return null;
  }
 
}
