import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from '../../../services/api.service';
import { DetallePaqueteDTO } from '../../../models/trama';

@Component({
  selector: 'app-detalle-paquete',
  templateUrl: './detalle-paquete.component.html',
  styleUrls: ['./detalle-paquete.component.css']
})
export class DetallePaqueteComponent implements OnInit {
  @Input() IdTramaEnvio: number;
  form: FormGroup;
  detallePaqueteList: DetallePaqueteDTO[] = [];
  collectionSize = 0;
  sMensaje: string = 'No existe data cargada';
  page = 1;
  pageSize = 10;

  constructor(private fb: FormBuilder, private apiService: ApiService, public activeModal: NgbActiveModal) {
      this.form = this.fb.group({
        NombrePaquete: [''],
        DescripcionError: ['']
      });
    }

  ngOnInit(){
    this.form = this.fb.group({
      NombrePaquete: [''],
      DescripcionError: ['']
    });
    
    this.verDetalle();
  }

  verDetalle(){
    const req = { 
      "IdTramaEnvio": this.IdTramaEnvio,
      "pageNumber": this.page-1,
			"pageSize": this.pageSize
    };

    this.apiService.setLoader('filtro');
    this.apiService.query('Trama/ConsultarDetallePaquete', req).subscribe((d: any) => {    
      this.apiService.remLoader('filtro');
      let result = d.headerResponse.resultResponse;
      if(result.Status=='OK'){
        let list: any[] = d.bodyResponse.Listcontent;
        
        console.log('d.bodyResponse---------------->', d.bodyResponse);

        this.detallePaqueteList = list;        
        this.collectionSize = d.bodyResponse.totalElements;
				
        console.log('this.detallePaqueteList-------->', this.detallePaqueteList);
        console.log('this.collectionSize------------>', this.collectionSize);


				if(this.collectionSize==0){
					this.sMensaje = 'No existen ';
				}
      }else{}
    },
      (e)=>{
			this.sMensaje = 'Ocurrio un error al realizar la consulta';
		})

  }

  cerrar(){
    this.activeModal.close();
  }
}
