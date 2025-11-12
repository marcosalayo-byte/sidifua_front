import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ToastService } from './../../../services/toast.service';
import { ApiService } from './../../../services/api.service';
import { UserService } from './../../../services/user.service';
import { UserDTO, loginDTO } from './../../../models/user-dto';
import { Router } from '@angular/router';

import { MessageAlertService } from '../../../services/message-alert.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  
  login: loginDTO = new loginDTO();
  recordarUsuario =false;

  constructor(
               private api: ApiService
              ,private usersrv: UserService
              ,private toast: ToastService
              ,private router: Router
              ,private messageAlert : MessageAlertService
             ) {  }

  ngOnInit() {

      if( localStorage.getItem('usuario')){          
          
          this.login.sUsuLogin=localStorage.getItem('usuario');         
          this.recordarUsuario=true;
      }
  }
/*===========================================================================
                                  Metodos
===========================================================================*/

  logeo(form : NgForm){

    if( form.invalid){return;}
    this.messageAlert.alert_load('Espere porfavor...');
       
    this.api.setLoader('login');
      this.api.query('Sesion/Login',form.value)
      .subscribe((d)=>{
        this.api.remLoader('login');
        if(d.headerResponse.resultResponse.Status=='OK'){
          let user_data: UserDTO = d.bodyResponse.oLoginResponse;

          // console.log(user_data.sUsuExpiracion,'Frm login - user_data');
          // console.log(d,'Frm login - d');

          this.login.sUsuLogin=user_data.sUsuLogin;
          
          this.api.userToken=d.bodyResponse.token 
       
          this.api.guardarToken(this.api.userToken);
          this.api.editIsAutenticadoObs(true);        
          this.api.editNroExpiracionObs(parseInt(user_data.sUsuExpiracion));
          this.usersrv.setUser(user_data,true);
          this.messageAlert.alert_close();

          if(this.recordarUsuario){
              localStorage.setItem('usuario',user_data.sUsuLogin);
          }
    
          this.router.navigateByUrl('general');
        
        }
        else
        {
          console.log(d.headerResponse.resultResponse.Description,'Frm : Login.C - d.headerResponse.resultResponse.Description');
          this.messageAlert.alert_error('error','Error..!',d.headerResponse.resultResponse.Description);
         
        }
      },
      (e)=>{
        console.log(e);
      })    

  }

}





