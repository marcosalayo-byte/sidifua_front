import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators ,FormControl} from '@angular/forms';

import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';
import { Cie10Create }   from './../../../models/cie10-create';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-cie10',
  templateUrl: './cie10.component.html',
  styleUrls: ['./cie10.component.css']
})
export class Cie10Component implements OnInit {
  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
  cieForm   : UntypedFormGroup;
  lstCie10    : any[] = [];
  Cie10_id:Number=0;
  nEstado:number=0;
  sAccion:string='';
  /**************************************************************************/
  usuarioSesion_Id: number =0;
  
  constructor(private fb:UntypedFormBuilder, private api: ApiService, private toastr: ToastService, private route:ActivatedRoute,private router: Router) { 
    this.iniciarFormulario();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Cie10_Id');
    this.Cie10_id=parseInt(Id);
     
   if(this.Cie10_id==0){

      this.sAccion='Nuevo Registro';
   }else{
    
    this.sAccion='Editar Registro';
    this.obtener(this.Cie10_id);
   }
  }
//
// Metodos
  iniciarFormulario(){
    let fecha=Date.now;
    this.cieForm=this.fb.group({
      Cie10_id       :[0],
      sCieCodigo     :['',Validators.required],
      sCieDescripcion:['',Validators.required], 
      nCieEstado     :[1],
      nCieUsuario_Id :[1],
      dCieFecha_Act  :['2023-04-24T13:26:05']

    });
  }

  guardarCie(){
    console.log(this.cieForm);

      let oCie=this.cieForm.value;

      let cie: Cie10Create = {
        Cie10_id        : oCie.Cie10_id ,
        sCieCodigo      : oCie.sCieCodigo,
        sCieDescripcion : oCie.sCieDescripcion,
        nCieEstado      : oCie.nCieEstado==false ? 0:1,
        dCieFecha_Act   : oCie.dCieFecha_Act,
        nCieUsuario_Id  : this.usuarioSesion_Id,
    
      }

      if(this.cieForm.invalid){
        Object.values( this.cieForm.controls).forEach( control=>{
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

      this.api.query('CIE10/Guardar',cie).subscribe((d)=>{
        console.log('[CIE10] data response',d.bodyResponse);
        let result = d.headerResponse.resultResponse;
        if(result.Status==eServiceStatus.OK){
          Swal.close();

          Swal.fire({
            icon: 'success',
            title: 'Registro',
            text:  'Cie10 se ha guardado correctamente',
            showConfirmButton: true,
            // timer: 1500
            //
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            // cancelButtonColor: '#d33',
            confirmButtonText: 'OK.!'
            // cancelButtonText: 'OK.!'

          })


          this.router.navigate(['/cie10consultar'])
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
    /**/
  }

/*
  ===============================================================================
     Metodos
  ===============================================================================*/
  obtener(id){
    console.log('id obtener',id);
   
    // this.api.setLoader('buscar');
    this.api.query('CIE10/GetById',{id}).subscribe((d)=>{
      //  this.api.remLoader('buscar');
      if(d.headerResponse.resultResponse.Status=eServiceStatus.OK){
        let lista: any = d.bodyResponse;
        if(lista.length==0){
          // this.textEmpty = `No hay resultados para ${this.search.value}`;
        }
        
         this.lstCie10 = lista;
         console.log(lista);
         console.log(lista.Cie10_id);

        //  this.cieForm = new FormGroup({
        //   Cie10_id: new FormControl(lista.Cie10_id),
        // });
        this.cieForm.reset({
          Cie10_id       :lista.Cie10_Id,
          sCieCodigo     :lista.sCieCodigo,
          sCieDescripcion:lista.sCieDescripcion, 
          nCieEstado     :lista.nCieEstado,
          nCieUsuario_Id :lista.nCieUsuario_Id,
          dCieFecha_Act  :lista.dCieFecha_Act
    
        });

         
      }
    },
    (e)=>{
      this.api.remLoader('buscar');
    })
  }


  
  /*
  ===============================================================================
     Validaciones
  ===============================================================================*/
  get validarCodigo(){
    return this.cieForm.get('sCieCodigo')?.invalid && this.cieForm.get('sCieCodigo')?.touched
  }
  get validarDescripcion(){
    return this.cieForm.get('sCieDescripcion')?.invalid && this.cieForm.get('sCieDescripcion')?.touched
  }
  /* Fin Validaciones
  ===============================================================================*/

}
