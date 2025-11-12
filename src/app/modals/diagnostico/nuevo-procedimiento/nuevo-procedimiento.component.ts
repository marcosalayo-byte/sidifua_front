import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from './../../../services/api.service';
import { DiagnosticoProcedimiento } from './../../../models/diagnostico-procedimiento';
import { DataListService } from './../../../services/data-list.service';
import { eServiceStatus } from './../../../models/api-response';

@Component({
  selector: 'app-nuevo-procedimiento',
  templateUrl: './nuevo-procedimiento.component.html',
  styleUrls: ['./nuevo-procedimiento.component.css']
})
export class NuevoProcedimientoComponent implements OnInit {

  itemList: any[] = [];
  filterList: any[] = [];
  search = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  filter = new UntypedFormControl('');
  textEmpty = 'No hay procedimiento.';

  constructor(
    private modalRef: NgbActiveModal,
    private fuaList: DataListService,
    private api: ApiService
    ) { }

  ngOnInit(): void {
    this.filter.valueChanges.subscribe((text)=>{
      this.filterList = this.fuaList.searchIn(this.itemList,['sPrcCodigo','sPrcNombre'],text);
    })
  }
  

  close(data: DiagnosticoProcedimiento){
    this.modalRef.close(data);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  buscar(){
    this.api.setLoader('buscar');
    this.api.query('Procedimiento/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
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
