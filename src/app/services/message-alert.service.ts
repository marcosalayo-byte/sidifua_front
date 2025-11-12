import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';


@Injectable({
  providedIn: 'root'
})
export class MessageAlertService {

  constructor() {

   }

  //  Swal.fire({
  //   allowOutsideClick:true,
  //   // title: 'info',
  //   text: 'Espere porfavor...',
  //   // icon: 'info'     
  // })
  alert_load(  text: string) {
    Swal.fire({
      allowOutsideClick:true,
      // icon,
      // title,
      text,
     
    });
    Swal.showLoading();
  }

  alert_close() {    
    Swal.close();
  }
  

   alert_success(icon: 'success' | 'error' | 'warning' | 'info', title: string, text: string) {
    Swal.fire({
      icon,
      title,
      text,
      showConfirmButton: true,
      showCancelButton: false,
      confirmButtonColor: '#3085d6',
      confirmButtonText: 'OK.!'
    });
  }

  alert_error(icon: 'success' | 'error' | 'warning' | 'info', title: string, text: string) {
    Swal.fire({
      icon,
      title,
      text,
      showConfirmButton: false,
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      confirmButtonText: 'OK.!',

      cancelButtonColor: '#d33',
      cancelButtonText: 'OK.!'
    });
  }

alert_info(icon: 'info', title: string='', text: string) {
    Swal.fire({
      icon,
      title,
      text,
      showConfirmButton: true,
      showCancelButton: false,
    
      // confirmButtonText: 'OK.!',

      // confirmButtonColor: '#3085d6',
      confirmButtonColor: '#0879f2',
      cancelButtonColor: '#d33',
      cancelButtonText: 'OK.!'
    });
  }

  alert_option(icon: 'success' | 'error' | 'warning' | 'info',title: string, text: string): Promise<string> {
    return Swal.fire({
      title,
      text,
      icon,
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        return 'Yes';
      } else {
        return 'Cancel';
      }
    });
  }


  alert_option3(title: string, text: string): Promise<string> {
    return new Promise<string>((resolve) => {
      Swal.fire({
        title,
        text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      }).then((result) => {
        if (result.isConfirmed) {
          resolve('Yes');
        } else {
          resolve('Cancel');
        }
      });
    });
  }
  
  

}
