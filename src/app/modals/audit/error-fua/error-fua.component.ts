import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorFUALDTO } from '../../../models/trama';
import { ApiService } from '../../../services/api.service';

interface ErrorFuaFlat {
  NroFUA?: string;
  FieldName?: string;
  RawMessage?: string;
  Expected?: string;
}

interface FuaGroup {
  nroFUA: string;
  errorCount: number;
  errors: ErrorFuaFlat[];
}

@Component({
  selector: 'app-error-fua',
  templateUrl: './error-fua.component.html',
  styleUrls: ['./error-fua.component.css']
})
export class ErrorFuaComponent implements OnInit {
  @Input() IdTramaEnvio: number;
  form: FormGroup;

  errorFUAList: any[] = [];
  mostrarList: FuaGroup[] = [];
  selected?: FuaGroup;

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

  private decodeHtmlEntities(input: string): string {
    if (!input) return input;
    const txt = document.createElement('textarea');
    txt.innerHTML = input;
    return txt.value;
  }

  private groupFlatList(flat: ErrorFuaFlat[]): FuaGroup[] {
    const map = new Map<string, FuaGroup>();
    for (const it of flat) {
      const key = (it.NroFUA || '(sin nro)').trim();
      if (!map.has(key)) {
        map.set(key, { nroFUA: key, errorCount: 0, errors: [] });
      }
      const g = map.get(key)!;
      g.errors.push(it);
      g.errorCount = g.errors.length;
    }
    return Array.from(map.values()).sort((a, b) => a.nroFUA.localeCompare(b.nroFUA));
  }

  selectItem(g: FuaGroup) {
    this.selected = g;
    const textoErrores = (g.errors || []).map(e => e.RawMessage || e.Expected || e.FieldName || '').join('\n');
    this.form.patchValue({
      NombrePaquete: g.nroFUA || '',
      DescripcionError: textoErrores
    });
  }

  buscarError() {    
    const req = { IdTramaEnvio: this.IdTramaEnvio };
    
    this.apiService.setLoader('filtro');
    this.apiService.query('Trama/ConsultarErroresFUA', req).subscribe((d: any) => {
      this.apiService.remLoader('filtro');
      
      const result = d?.headerResponse?.resultResponse;
      if (result?.Status !== 'OK') {
        this.sMensaje = result?.Message ?? 'Error en consulta';
        return;
      }

      const bodyResponse = d?.bodyResponse;
      console.log('bodyResponse raw ->', bodyResponse);
      console.log('bodyResponse keys ->', bodyResponse ? Object.keys(bodyResponse) : null);

    let payload: any = null;
    payload = bodyResponse?.content ?? bodyResponse?.Listcontent ?? bodyResponse?.ListContent ?? bodyResponse?.listcontent ?? bodyResponse;

    if (payload && typeof payload === 'object' && !Array.isArray(payload) && Array.isArray(payload.Listcontent)) {
      payload = payload.Listcontent;
    }

    const listArray: any[] = Array.isArray(payload) ? payload : [];

    this.errorFUAList = listArray;

    let groups: FuaGroup[] = [];

    if (listArray.length > 0 && listArray[0].Errors) {
      groups = listArray.map((g: any) => ({
        nroFUA: g.NroFUA ?? g.nroFua ?? g.nroFUA ?? '',
        errorCount: g.ErrorCount ?? g.errorCount ?? (Array.isArray(g.Errors) ? g.Errors.length : 0),
        errors: (g.Errors ?? []).map((e: any) => ({
          NroFUA: e.NroFUA ?? e.NroFua ?? g.NroFUA,
          FieldName: e.FieldName ?? e.Field ?? '',
          RawMessage: this.decodeHtmlEntities(e.RawMessage ?? e.rawMessage ?? '')
        }))
      }));
    }
    else if (listArray.length > 0 && ('NroFUA' in listArray[0] || 'NroFua' in listArray[0])) {
      const flat = listArray.map(x => ({
        NroFUA: x.NroFUA ?? x.NroFua ?? x.nroFUA ?? '',
        FieldName: x.FieldName ?? x.Field ?? '',
        RawMessage: this.decodeHtmlEntities(x.RawMessage ?? x.rawMessage ?? '')
      }));
      groups = this.groupFlatList(flat);
    } else {
      groups = [];
    }

    this.mostrarList = groups;
    if (this.mostrarList.length > 0) {
      this.selectItem(this.mostrarList[0]);
    } else {
      this.form.patchValue({ NombrePaquete: '', DescripcionError: '' });
    }

  }, (e) => {
    this.apiService.remLoader('filtro');
    this.sMensaje = 'Ocurrió un error al realizar la consulta';
    console.error(e);
  });
}  

  cerrar() {
    this.activeModal.close();
  }
}