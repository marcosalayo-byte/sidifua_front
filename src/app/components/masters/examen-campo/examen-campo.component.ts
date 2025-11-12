import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-examen-campo',
  templateUrl: './examen-campo.component.html',
  styleUrls: ['./examen-campo.component.css']
})
export class ExamenCampoComponent implements OnInit{

  /*===========================================================================
  =                                  Variables                                =
  ===========================================================================*/
 formExamenCampo : FormGroup;
  
  nTitulo   :boolean=false;
  nTexto    :boolean=false;
  nNumerico :boolean=false;
  nDecimal  :boolean=false;
  nOpcion   :boolean=false;

  sAccion   : string ='';
  /***************************************************************************/
  constructor(private fb:FormBuilder) { 
    this.crearFormExamenCampo();
  }
  
  ngOnInit(): void {

  }
  /*============================================================================
  =                                 Metodos Examen                             =
  ============================================================================*/
  crearFormExamenCampo(){

    this.formExamenCampo=this.fb.group({
      ExamenCampo_Id        :[0],  
      Examen_Id             :[0],  
      sExaCamNombre         :['',[Validators.required,Validators.minLength(5),Validators.maxLength(10)]],  
      nExaCamEsNumerico     :[0 ,Validators.required],
      sExaCamValor          :['init',Validators.required],
      nExaCamTipo           :[0,Validators.required],  

      nExaCamOrden          :[0,Validators.required], 
      sExaCamUnidad         :['',Validators.required], 
      sExaCamRango          :['',Validators.required], 
      sExaCamDescricion     :['',Validators.required],  

      sExaCamMetodoEnsayo   :['',Validators.required],
      nExaCamEstado         :[0,Validators.required],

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
  guardarExamenCampo(){

  }
}
