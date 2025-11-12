import { Component, HostListener, OnInit } from '@angular/core';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit{
  title = 'app';
                              // 3600000
  //private inactivityTimeout = 300000; // 5 minutos de inactividad (en milisegundos)
  private inactivityTimeout = 0; // 5 minutos de inactividad (en milisegundos)
  private inactivityTimer: any;

/*===========================================================================*
 *                          Metodo de Inactividad                            *
 *===========================================================================*/
  constructor(private apiService:ApiService) {

    apiService.isNroExpiracionObs.subscribe( valor=>{ this.inactivityTimeout=valor; });
    if(this.inactivityTimeout>0){
      this.resetTimer();
    }
  }

  ngOnInit(){
	 if(this.apiService.estaAutenticado())
	 {
		 console.log('Usuario AUTENTICADO');
	 }
  }

  @HostListener('window:mousemove')
  @HostListener('window:keydown')
  @HostListener('window:click')

  resetTimer(): void {
    clearTimeout(this.inactivityTimer);
    this.inactivityTimer = setTimeout(() => {

      this.apiService.logout();

    }, this.inactivityTimeout);
  }
/*===========================================================================*/

}
