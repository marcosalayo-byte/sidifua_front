import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from './../../../services/api.service';
import { DiagnosticoSubcomponente } from './../../../models/diagnostico-subcomponente';
import { DataListService } from './../../../services/data-list.service';
import { eServiceStatus } from './../../../models/api-response';

@Component({
  selector: 'app-nuevo-subcomponente',
  templateUrl: './nuevo-subcomponente.component.html',
  styleUrls: ['./nuevo-subcomponente.component.css']
})
export class NuevoSubcomponenteComponent implements OnInit {

  itemList: any[] = [];
  filterList: any[] = [];
  search = new UntypedFormControl('', [Validators.required, Validators.minLength(3)])
  filter = new UntypedFormControl('');
  textEmpty = 'No hay subcomponentes.';

  constructor(
    private modalRef: NgbActiveModal,
    private fuaList: DataListService,
    private api: ApiService
    ) { }

  ngOnInit(): void {
    this.filter.valueChanges.subscribe((text)=>{
      this.filterList = this.fuaList.searchIn(this.itemList,['sSubCodigo','sSubNombre'],text);
    })
  }
  

  close(data: DiagnosticoSubcomponente){
    this.modalRef.close(data);
  }
  dismiss(){
    this.modalRef.dismiss()
  }

  buscar(){
    this.api.setLoader('buscar');
    this.api.query('SubComponente/Buscar',{Cadenabusqueda:this.search.value}).subscribe((d)=>{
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
