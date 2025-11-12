import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { eServiceStatus } from './../../../models/api-response';
import { DiagnosticoDispositivo } from './../../../models/diagnostico-dispositivo';
import { ApiService } from './../../../services/api.service';
import { DataListService } from './../../../services/data-list.service';

@Component({
  selector: 'app-nuevo-dispositivo',
  templateUrl: './nuevo-dispositivo.component.html',
  styleUrls: ['./nuevo-dispositivo.component.css']
})
export class NuevoDispositivoComponent implements OnInit {

  itemList: any[] = [];
  filterList: any[] = [];
  search = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  filter = new UntypedFormControl('');
  textEmpty = 'No hay dispositivos.';

  constructor(
    private modalRef: NgbActiveModal,
    private fuaList: DataListService,
    private api: ApiService
    ) { }

  ngOnInit(): void {
    this.filter.valueChanges.subscribe((text)=>{
      this.filterList = this.fuaList.searchIn(this.itemList,['sProCodigo','sProNombre','sProPresentacion','sProCaracteristicas'],text);
    })
  }
  

  close(data: DiagnosticoDispositivo){
    this.modalRef.close(data);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  buscar(){
    this.api.setLoader('buscar');
    this.api.query('ProductoSanitario/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
      this.api.remLoader('buscar');
      if(d.headerResponse.resultResponse.Status=eServiceStatus.OK){
        let lista: any[] = d.bodyResponse;
        if(lista.length==0){
          this.textEmpty = `No hay resultados para ${this.search.value}`;
        }
        this.itemList = lista;
        this.filterList = lista;
      }
    },
    (e)=>{
      this.api.remLoader('buscar');
    })
  }

}
