import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorPaqueteDTO } from '../../../models/trama';
import { ApiService } from '../../../services/api.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-error-paquete',
  templateUrl: './error-paquete.component.html',
  styleUrls: ['./error-paquete.component.css']
})
export class ErrorPaqueteComponent implements OnInit{
  @Input() IdTramaEnvio: number;
  form: FormGroup;

  errorPaqueteList: ErrorPaqueteDTO[] = [];
  sMensaje: string = "";  

  constructor(private fb: FormBuilder, private apiService: ApiService, public activeModal: NgbActiveModal) {
    this.form = this.fb.group({
      NombrePaquete: [''],
      DescripcionError: ['']
    });
  }

  ngOnInit(): void {
    this.buscarError();
  }

  buscarError()
  {
    let req = {
			"IdTramaEnvio": this.IdTramaEnvio
		};

    this.apiService.setLoader('filtro');
    this.apiService.query('Trama/ConsultarErrorPaquete', req).subscribe((d)=>{
      this.apiService.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.content;
        
        this.errorPaqueteList = list;
        
        if(list.length>0){
          const item = this.errorPaqueteList[0];
          const textoErrores = (item.Error ?? '')
            .split('|')
            .map(s => s.trim())
            .filter(Boolean)
            .join('\n');

          this.form.patchValue({
            NombrePaquete: item.NombreTrama ?? '',
            DescripcionError: textoErrores
          });
        }
      }else{}
    },
      (e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})
  }

  cerrar()
  {
    this.activeModal.close();
  }
}
