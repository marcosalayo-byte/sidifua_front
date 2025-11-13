import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-estado-proceso',
  templateUrl: './estado-proceso.component.html',
  styleUrls: ['./estado-proceso.component.css']
})

export class EstadoProcesoComponent implements OnInit{
  @Input() nombreTrama: string;
  sMensaje: string = 'No existe data cargada';
  data: any = null;
  loading: boolean = false;

  constructor(private apiService: ApiService, public activeModal: NgbActiveModal){}

  ngOnInit(): void {
    this.verEstadoProceso();
  }

  verEstadoProceso(): void {
    const paquete = encodeURIComponent(this.nombreTrama);
    const path = `Trama/ConsultarEstadoPaqueteSis/${paquete}`;

    this.loading = true;
    this.sMensaje = '';
    this.apiService.setLoader('filtro');

    this.apiService.get(path).subscribe({
      next: (d: any) => {
        this.loading = false;
        this.apiService.remLoader('filtro');

        if (!d) {
          this.sMensaje = 'Respuesta vacía del servidor';
          this.data = null;
          return;
        }

        // Caso: { estado: "OK", data: { ... } }
        if (d.estado !== undefined) {
          if (String(d.estado).toUpperCase() === 'OK') {
            this.data = d.data ?? d;
            if(this.data.observaciones)
            {
              const nombreTrama = this.nombreTrama;
              const observaciones = this.data.observaciones;

              this.procesarFuas(nombreTrama, observaciones);          
            }
            this.sMensaje = '';
          } else {
            this.data = null;
            this.sMensaje = d?.mensaje ?? d?.message ?? `Estado: ${d.estado}`;
          }
          return;
        }

        // Caso: wrapper FMSAC: headerResponse/resultResponse + bodyResponse
        if (d?.headerResponse?.resultResponse) {
          const result = d.headerResponse.resultResponse;
          if (result.Status === 'OK') {
            this.data = d.bodyResponse ?? d.body ?? null;
            this.sMensaje = '';
          } else {
            this.data = null;
            this.sMensaje = result?.Message ?? 'Estado no OK';
          }
          return;
        }

        // Caso: { Status: "OK", data: ... }
        if (d?.Status !== undefined) {
          if (d.Status === 'OK') {
            this.data = d.data ?? d;
            this.sMensaje = '';
          } else {
            this.data = null;
            this.sMensaje = d?.Message ?? 'Estado no OK';
          }
          return;
        }

        // Fallback: asigna todo lo recibido
        this.data = d;
        this.sMensaje = '';
      },
      error: (err: any) => {
        this.loading = false;
        this.apiService.remLoader('filtro');

        if (err?.error?.error) {
          this.sMensaje = err.error.error;
        } else if (err?.message) {
          this.sMensaje = err.message;
        } else if (err?.status) {
          this.sMensaje = `Error ${err.status}: ${err.statusText ?? 'Error en la petición'}`;
        } else {
          this.sMensaje = 'Ocurrió un error al realizar la consulta';
        }

        console.error('Error en verEstadoProcesoPaquete:', err);
        this.data = null;
      }
    });
  }

  close(result?: any): void {
    this.activeModal.close(result);
  }

  // Dismiss (cierre por cancelar)
  dismiss(reason?: any): void {
    this.activeModal.dismiss(reason);
  }

  procesarFuas(nombreTrama: string, observaciones: any[]) {
    const fuas = observaciones.map(obs => ({
      fua: obs.fua,
      estado: Array.isArray(obs.errores) && obs.errores.length > 0 ? 'NOK' : 'OK'
    }));

    const req = {
      nombreTrama: nombreTrama,
      fuas: fuas
    };

    this.apiService.query('Trama/ActualizarFUAsPaquete', req).subscribe({
      next: (resp) => {
        console.log('Actualización enviada:', resp);
      },
      error: (err) => {
        console.error('Error al enviar actualización:', err);
      }
    });
  }
}
