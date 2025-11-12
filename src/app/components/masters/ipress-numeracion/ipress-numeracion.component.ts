import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { Ipress, IpressDto, IpressNumeracionDto } from '../../../models/ipress';
import { eServiceStatus } from './../../../models/api-response';

import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';
import { MessageAlertService } from '../../../services/message-alert.service';

@Component({
  selector: 'app-ipress-numeracion',
  templateUrl: './ipress-numeracion.component.html',
  styleUrls: ['./ipress-numeracion.component.css']
})
export class IpressNumeracionComponent implements OnInit {
/*===========================================================================
  =                                  Variables                              =
  ===========================================================================*/
  //  frmIpress  : FormGroup;
   Ipress     : Ipress;
  // Ipress      : IpressDto;
 

  Ipress_Id   : number =0;

  sMensaje    : string = 'No existe data cargada';
 
  usuarioSesion_Id: number =0;
  collectionSize = 0;
 /****************************************************************************/

  // constructor(private fb:FormBuilder,private route:ActivatedRoute, private apiService: ApiService,private router: Router, private messageAlert : MessageAlertService) { }
  constructor(private fb:UntypedFormBuilder, private route:ActivatedRoute, private apiService: ApiService, private messageAlert : MessageAlertService) { 
    // this.crearFormIpress();
  }

  ngOnInit(): void {
    const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
    this.usuarioSesion_Id=usuarioLocalStorage.param1;

    const Id= this.route.snapshot.paramMap.get('Ipress_Id');

    this.Ipress_Id=parseInt(Id);

    if(this.Ipress_Id==0){
      this.messageAlert.alert_error('error','Error..!','Error contactese cons u administrador');

    }else{

      this.ObtenerIpress(this.Ipress_Id);
    }
    // console.log(this.Ipress_Id);

    // this.crearFormIpress();
  }



   /*===========================================================================
   =                                   Metodos                                 =
   ============================================================================*/


   cargarFormIpress(oIpress: Ipress){
	   console.log('Contenido oIpress: ',oIpress);

     this.Ipress={
       Ipress_Id           :oIpress.Ipress_Id ,
       sIprCodigo          :oIpress.sIprCodigo,
       sIprNombre          :oIpress.sIprNombre,
       nIprNumero          :oIpress.nIprNumero,
       nIprActivarNro      :oIpress.nIprActivarNro,
     };
	 console.log('Contenido Ipress: ',this.Ipress);

   }

   
   ObtenerIpress(Id:number){
    let req = {
      "Id": Id,
    };
    this.apiService.query('Ipress/ObtenerIpressId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){

        let oIpress: any = d.bodyResponse;
        // this.Ipress = oIpress;
        console.log('IPRESS', oIpress);
        this.cargarFormIpress(oIpress);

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

  guardarIpressNumeracion(oIpress :NgForm){
    console.log('id', oIpress.value.Ipress_Id);
    console.log('guardado .....', oIpress.value);

    let ipressNumeracion: IpressNumeracionDto ={
      Ipress_Id         :oIpress.value.Ipress_Id,
      nIprNumero        :oIpress.value.nIprNumero,
      nIprActivarNro    :oIpress.value.nIprActivarNro=== false ? 0 : 1,
      nIprUsuario_Id    :this.usuarioSesion_Id
    }

    // console.log('ipressNumeracion',ipressNumeracion);

      this.messageAlert.alert_load('Espere porfavor...');    
      this.apiService.query('Ipress/GuardarIpressNumeracion',ipressNumeracion).subscribe((d)=>{

       
        let result = d.headerResponse.resultResponse;
        console.log('[d] data response',d);
        console.log('data response **',d.bodyResponse);
        let nRegistrar:boolean=d.bodyResponse

        if(result.Status==eServiceStatus.OK){
          // this.cargarDataFormUsuario(usu);         

          this.messageAlert.alert_close();
          this.messageAlert.alert_success('success','Proceso','La numeracion de la Ipress se ha guardado correctamente');
          // this.router.navigate(['/ipressconsultar'])
        }else{
          this.messageAlert.alert_error('error','Error..!',d.headerResponse.resultResponse.Description);
        
        }
      },
      (e)=>{
      })
    
   }

}
