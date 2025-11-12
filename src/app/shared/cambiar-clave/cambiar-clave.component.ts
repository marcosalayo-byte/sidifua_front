import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';
import { eServiceStatus } from '../../models/api-response';
import { Router } from '@angular/router';
import { UsuarioDto } from '../../models/usuario';
import Swal from 'sweetalert2';
import { MessageAlertService } from '../../services/message-alert.service';

@Component({
  selector: 'app-cambiar-clave',
  templateUrl: './cambiar-clave.component.html',
  styleUrls: ['./cambiar-clave.component.css']
})
export class CambiarClaveComponent implements OnInit {

/*===========================================================================
=                                  Variables                                =
===========================================================================*/
  oUsuario: UsuarioDto;
  nUsuario_Id:number;
  sMensaje   :string;
  sUsuario   :string;

  usuarioForm   : UntypedFormGroup;

  constructor(
    private fb       : UntypedFormBuilder
    ,private api     : ApiService
    ,private usersrv : UserService
    ,private toast   : ToastService
    ,private messageAlert : MessageAlertService
    ,private router  : Router
  ) {
    this.obtenerUsuarioC();
    this.crearFormUsuario();
  }

  ngOnInit(): void {

  }


obtenerUsuarioC(){
  const usuarioLocalStorage = JSON.parse(localStorage.getItem('user'));
  //  this.usuarioSesion_Id=usuarioLocalStorage.param1;
   this.nUsuario_Id=parseInt(usuarioLocalStorage.param1);
   this.sUsuario=usuarioLocalStorage.sUsuLogin;

   console.log(this.nUsuario_Id,'Frm: CambiarClave.C - nUsuario_Id ===>');
   console.log(this.sUsuario,   'Frm: CambiarClave.C - sUsuario    ===>');
    this.ObtenerUsuario(this.nUsuario_Id);
}
crearFormUsuario(){

  this.usuarioForm=this.fb.group({
    sUsuLogin      : [this.sUsuario,Validators.required],
    sUsuPassword   : ['',Validators.required],
    sUsuNewPassword: ['',Validators.required],
  });
}

//
  ObtenerUsuario(Usuario_Id){
    let req = {
      "Id": Usuario_Id,
    };

    this.api.query('Usuario/ObtenerUsuarioId',req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      console.log('Usuario_Id obtener',Usuario_Id);
      if(result.Status=='OK'){
        let lista: any[] = d.bodyResponse;

        // this.lstUsuario = lista;
         this.oUsuario=lista[0];

        // oUsuario=oUsuario;
        console.log(this.oUsuario,'Frm : CambiarClave.C - oUsuario');
        // console.log(oUsuario,'CambiarClave - oUsuario');
        // console.log(oUsuario.sUsuLogin     ,'CambiarClave - oUsuario.sUsuLogin');
        // console.log(oUsuario.sUsuContrasena,'CambiarClave - oUsuario.sUsuContrasena');



        // this.cargarDataFormUsuario(this.usuario);

        // this.collectionSize = d.bodyResponse.totalElements;

        if(lista.length==0){
          this.sMensaje = 'No existen ';
        }
      }else{
        // this.toastr.fail(result.Status,result.Description);
      }
    },
    (e)=>{
      this.sMensaje = 'Ocurrio un error al realizar la consulta';
    })
  }

  cambiarPassword(){

    const sUsuarioFrm = this.usuarioForm.get('sUsuLogin').value;
    const sPaswwordFrm = this.usuarioForm.get('sUsuPassword').value;
    const sPaswwordNewFrm = this.usuarioForm.get('sUsuNewPassword').value;
    // console.log('Valor sUsuarioFrm :', sUsuarioFrm);
    // console.log('Valor sPaswwordFrm:', sPaswwordFrm);

    if(this.usuarioForm.invalid){
      Object.values( this.usuarioForm.controls).forEach( control=>{
        control.markAsTouched();
      });
      return;
    }

    if(sUsuarioFrm==this.oUsuario.sUsuLogin){
      if(sPaswwordFrm==this.oUsuario.sUsuContrasena){
        this.oUsuario.sUsuContrasena=sPaswwordNewFrm;
        console.log(this.oUsuario,'this.oUsuario new');

        this.guardarUsuario(this.oUsuario,sPaswwordNewFrm);

      }else
      {
        this.messageAlert.alert_info('info','Validación..!','El password ingresado no es correcto');       
        
      }
    }
    else
    {
      this.messageAlert.alert_info('info','Validación..!','El usuario no es correcto fue modificado');
    }

  }

  guardarUsuario(usuario: UsuarioDto, sPassword:string){


    this.messageAlert.alert_load('Espere porfavor...');
      
      usuario.sUsuContrasena=sPassword;
      this.api.query('Usuario/Guardar',usuario).subscribe((d)=>{

        let result = d.headerResponse.resultResponse;
        console.log('data response **',d.bodyResponse);
        let usu:UsuarioDto=d.bodyResponse

        if(result.Status==eServiceStatus.OK){
          this.messageAlert.alert_close();
          this.messageAlert.alert_success('success','Proceso','La Password del usuario se ha modificado correctamente');
          this.router.navigate(['/general'])

        }else{
          this.messageAlert.alert_error('error','Error..!',result.Description);
        }
      },
      (e)=>{
       
      })

  }
/*===========================================================================
=                                Validaciones                               =
===========================================================================*/

  get usuarioNoValido(){
    return this.usuarioForm.get('sUsuLogin').invalid && this.usuarioForm.get('sUsuLogin').touched
  }
  get PasswordNoValido(){
    return this.usuarioForm.get('sUsuPassword').invalid && this.usuarioForm.get('sUsuPassword').touched
  }
  get PasswordNewNoValido(){
    return this.usuarioForm.get('sUsuNewPassword').invalid && this.usuarioForm.get('sUsuNewPassword').touched
  }
}
