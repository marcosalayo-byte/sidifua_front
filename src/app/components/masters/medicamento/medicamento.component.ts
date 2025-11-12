import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MedicamentoDto } from '../../../models/medicamento';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-medicamento',
  templateUrl: './medicamento.component.html',
  styleUrls: ['./medicamento.component.css']
})
export class MedicamentoComponent implements OnInit {

  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
  formMedicamento : UntypedFormGroup;
  medicamento     : MedicamentoDto;
  medicamento_Id  : number =0;
  nEstado         : boolean=false;
  sAccion         : string ='';
  sMensaje        : string = 'No existe data cargada';
  /**************************************************************************/
  usuarioSesion_Id: number =0;
  collectionSize = 0;


  constructor(private fb:UntypedFormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router) {
    this.crearFormMedicamento();
  }


  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Medicamento_Id');
    this.medicamento_Id=parseInt(Id);

      if(this.medicamento_Id==0){
        this.sAccion="Nuevo Registro";

      }else{
        this.sAccion="Editar Registro";
        this.ObtenerMedicamento(this.medicamento_Id);
      }
  }


  /*===========================================================================
  =                                   Metodos                                 =
  ============================================================================*/



  crearFormMedicamento(){
    this.formMedicamento=this.fb.group({
      Medicamento_Id        :[0],
      sMedCodigoSISMED      :['',[Validators.required,Validators.minLength(5),Validators.maxLength(10)]],
      sMedNombre    	      :['',Validators.required],
      sMedPresentacion      :['',Validators.required],
      sMedConcentracion     :['',Validators.required],

      sMedUnidadMedida      :['',Validators.required],
      sMedPetitorio         :['',Validators.required],


      nMedUsuario_Id        :[0,Validators.required],
      nMedEstado            :[0,Validators.required],

    });
  }

  ObtenerMedicamento(Id:number){
    let req = {
      "Id": Id,
    };
    console.log(req)
    this.apiService.query('Medicamento/ObtenerMedicamentoId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      console.log(result)
      if(result.Status=='OK'){

        let oMedicamento: any = d.bodyResponse;
        this.medicamento = oMedicamento;

        this.cargarMedicamento(this.medicamento);

        this.collectionSize = d.bodyResponse.totalElements;

        if(oMedicamento.length==0){
          this.sMensaje = 'No existen ';
        }

      }else{

      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })
  }

  cargarMedicamento(medicamento: MedicamentoDto){
    this.formMedicamento.setValue({
      Medicamento_Id        :medicamento.Medicamento_Id,
      sMedCodigoSISMED      :medicamento.sMedCodigoSISMED,
      sMedNombre    	      :medicamento.sMedNombre,
      sMedPresentacion      :medicamento.sMedPresentacion,
      sMedConcentracion     :medicamento.sMedConcentracion,

      sMedUnidadMedida      :medicamento.sMedUnidadMedida,
      sMedPetitorio         :medicamento.sMedPetitorio.trim(),

      nMedUsuario_Id        :medicamento.nMedUsuario_Id,
      nMedEstado            :medicamento.nMedEstado
    });

  }

  guardarMedicamento(){
    let oMed=this.formMedicamento.value;


    let medicamento: MedicamentoDto ={

       Medicamento_Id      :oMed.Medicamento_Id
      ,sMedCodigoSISMED    :oMed.sMedCodigoSISMED
      ,sMedNombre          :oMed.sMedNombre
      ,sMedPresentacion    :oMed.sMedPresentacion
      ,sMedConcentracion   :oMed.sMedConcentracion

      ,sMedUnidadMedida    :oMed.sMedUnidadMedida
      ,sMedPetitorio       :oMed.sMedPetitorio

      ,nMedUsuario_Id      :this.usuarioSesion_Id
      ,nMedEstado          :oMed.nMedEstado === false ? 0 : 1
    }
    console.log(medicamento)

      if(this.formMedicamento.invalid){
        Object.values( this.formMedicamento.controls).forEach( control=>{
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

      this.apiService.query('Medicamento/Guardar',medicamento).subscribe((d)=>{

        let result = d.headerResponse.resultResponse;
        let usu:MedicamentoDto=d.bodyResponse

        if(result.Status=='OK'){

          Swal.close();

          Swal.fire({
            icon: 'success',
            title: 'Proceso',
            text:  'El medicamento se ha guardado correctamente',
            showConfirmButton: true,
            // timer: 1500
            //
            showCancelButton: false,
            confirmButtonColor: '#3085d6',
            // cancelButtonColor: '#d33',
            confirmButtonText: 'OK.!'
            // cancelButtonText: 'OK.!'

          })
           this.router.navigate(['/medicamentoconsultar'])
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
    return this.formMedicamento.get('sMedCodigoSISMED').invalid && this.formMedicamento.get('sMedCodigoSISMED').touched
  }
  get validarNombre(){
    return this.formMedicamento.get('sMedNombre').invalid && this.formMedicamento.get('sMedNombre').touched
  }
  get validarPresentacion(){
    return this.formMedicamento.get('sMedPresentacion').invalid && this.formMedicamento.get('sMedPresentacion').touched
  }
  get validarConcentracion(){
    return this.formMedicamento.get('sMedConcentracion').invalid && this.formMedicamento.get('sMedConcentracion').touched
  }
  get validarMedUnidadMedida(){
    return this.formMedicamento.get('sMedUnidadMedida').invalid && this.formMedicamento.get('sMedUnidadMedida').touched
  }

}
