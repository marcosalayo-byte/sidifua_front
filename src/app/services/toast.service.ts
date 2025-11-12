import { Injectable, TemplateRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { eServiceStatus } from '../models/api-response';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  constructor(private toastr: ToastrService) { }

  success(message: string, title: string = null){
    this.iToastr('success',message,title,'bg-success');
  }
  error(message: string, title: string = null){
    this.iToastr('error',message,title,'bg-danger');
  }
  info(message: string, title: string = null){
    this.iToastr('info',message,title,'bg-info');
  }
  warning(message: string, title: string = null){
    this.iToastr('warning',message,title,'bg-warning');
  }

  private iToastr(type: string, message: string, title: string = null, bgClass: string, automatic: boolean = true){
    this.toastr[type](message,title, {enableHtml:true, toastClass:bgClass, disableTimeOut: !automatic, closeButton: !automatic});
  }

  fail(status: eServiceStatus | string, message: string){
    console.log('[TOAST SERVICE] FAIL INICIADO',status,message);
    if(status==eServiceStatus.WARNING){
      this.warning(message);
    }else if(status==eServiceStatus.ERROR){
      this.error(message, '[ERROR] Porfavor comunicarse con el area de soporte tecnico.')
    }
  }
}