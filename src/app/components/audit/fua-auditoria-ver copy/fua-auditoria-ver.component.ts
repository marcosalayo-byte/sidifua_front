import { AfterViewInit, Component, OnInit, Output, ViewChild,EventEmitter } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';

// import { UserService } from '../../../services/user.service';
import { ApiService } from '../../../services/api.service';
import { eServiceStatus } from './../../../models/api-response';

import { DatosGeneralesComponent } from '../../fua/datos-generales/datos-generales.component';
import { ActividadesPreventivasComponent } from '../../fua/actividades-preventivas/actividades-preventivas.component';
import { VacunasComponent } from '../../fua/vacunas/vacunas.component';
import { DiagnosticoComponent } from '../../fua/diagnostico/diagnostico.component';
import { Dx } from './../../../models/dx';
import { FuaAprobarComponent } from '../../fua/fua-aprobar/fua-aprobar.component';

@Component({
  selector: 'app-fua-auditoria-ver',
  templateUrl: './fua-auditoria-ver.component.html',
  styleUrls: ['./fua-auditoria-ver.component.css']
})
export class FuaAuditoriaVerComponent implements OnInit, AfterViewInit {

  
  private saveList: {name: string, ussing: boolean, complete: boolean}[] = [];
  isEdit: boolean = true;
  fua_id: number = 0;
    	
  @ViewChild(DatosGeneralesComponent)           goFUA1  : DatosGeneralesComponent;
  @ViewChild(ActividadesPreventivasComponent)   goFUA21 : ActividadesPreventivasComponent;
  @ViewChild(VacunasComponent)                  goFUA22 : VacunasComponent;
  @ViewChild(DiagnosticoComponent)              goFUA3  : DiagnosticoComponent;
  @ViewChild(DiagnosticoComponent)              child_dx: DiagnosticoComponent;

  @ViewChild(FuaAprobarComponent)               goAprobar: FuaAprobarComponent;

  /*Datos generales*/ 
  @Output() edadCambiada      = new EventEmitter<number>();
  parentForm    : UntypedFormGroup;

  edad          : UntypedFormControl = new UntypedFormControl(0);
  sexo          : UntypedFormControl = new UntypedFormControl(0);
  nSaludMaterna : UntypedFormControl = new UntypedFormControl(0);

  updateDxForm  : UntypedFormGroup;

  constructor(
    private fb: UntypedFormBuilder,
    // private usersrv: UserService,
    private api: ApiService,
    private router: Router,
    private activatedRouter: ActivatedRoute,
    private modal: NgbModal

  ) { 
    this.fua_id = +this.activatedRouter.snapshot.paramMap.get('fua_id');
      console.log(this.fua_id ,'ID Fua ====>');
      this.api.editIdFuaObs(this.fua_id);           //IdFua Observable         

      if(this.fua_id>0){
        this.isEdit = true;
      }

  }

  ngOnInit(): void {

    this.parentForm = this.fb.group({
      dPerFechaNacimiento: [0],
      edad: ['']
    });


    this.saveList = [
      {name: 'FUA1',          ussing: false, complete: false},
      {name: 'FUA21',         ussing: false, complete: false},
      {name: 'FUA22',         ussing: false, complete: false},
      {name: 'FUA3',          ussing: false, complete: false},
      // {name: 'OBSERVACIONES', ussing: false, complete: false},
    ]
    
      this.updateDxForm = this.fb.group({
      LstMedicamentoEntregaActualizar: this.fb.array([]),
      LstProductoSanitarioEntregaActualizar: this.fb.array([]),
      LstProcedimientoEntregaActualizar: this.fb.array([]),
      LstSubComponenteEntregaActualizar: this.fb.array([])
    })

  }

  /*Inicio*/
  private getUpdListDx(key: string): UntypedFormArray{
    return this.updateDxForm.get(key) as UntypedFormArray;
  }
  private getUpdListDxByType(type: string): UntypedFormArray{
    return this.getUpdListDx(this.getUpdListName(type));
  }
  private getReqLogListByType(type: string){
    let obj = {};
    obj[this.getUpdListName(type)] = this.getUpdListDxByType(type).value;
    return obj;
  }
  private getUpdListName(type: string): string{
    switch(type){
      case 'producto':
        return 'LstMedicamentoEntregaActualizar';
      case 'dispositivo':
        return 'LstProductoSanitarioEntregaActualizar';
      case 'procedimiento':
        return 'LstProcedimientoEntregaActualizar';
      case 'subcomponente':
        return 'LstSubComponenteEntregaActualizar';
    }
  }

  /*  Fin */
  
  addUpd(upd: {type: string, data: any}){
    let search_list_name: string = this.getUpdListName(upd.type);
    
    let fa_value: any[] = this.updateDxForm.get(search_list_name).value;
    let fi = fa_value.findIndex((i)=>i.id==upd.data.id);
    // console.log('[FUA NUEVO] ADD-UPD: SEARCH EXIST VALUE WITH INDEX',fi);
    if(fi===-1){
      this.getUpdListDx(search_list_name).push(this.fb.group(upd.data));
    }else{
      this.getUpdListDx(search_list_name).at(fi).reset(upd.data);
    }
    console.log('[FUA NUEVO] ADD-UPD: ',this.getUpdListDx(search_list_name));
  }

  ngAfterViewInit(){
    // this.cdRef.detectChanges();

    if(this.isEdit){
       this.loadFUA();
    }
  }

/*JLRU : 10-10-2023
  ================================================================================
  =                                   METODOS                                    =
  ================================================================================
*/

  ObtenerEdad_FuaNuevo(edad: number) {
    this.edad.setValue(edad);
    this.edadCambiada.emit(edad);
    console.log('[FUA-NUEVO] Edad recibida de Datos-generales:', edad);
  }

  obtenerNroSaludMaterna(saludMaterna:number){
    console.log('[FUA NUEVO] Salud materna recibida', saludMaterna);
    this.nSaludMaterna.setValue(saludMaterna);
  }
 
  recibeSexo(sexo: number){
    console.log('[FUA NUEVO] RECIBE SEXO', sexo);
    this.sexo.setValue(sexo);
  }

  private loadFUA(){
    let req = {
      id: this.fua_id
    }
    this.api.query('FUA/ConsultarxId', req).subscribe((d)=>{
      let result = d.headerResponse.resultResponse;
      if(result.Status==eServiceStatus.OK){
        console.log('Fua General', d.bodyResponse);

        let FUA1  : object = d.bodyResponse.Fua1;
        let FUA2_1: object = d.bodyResponse.Fua2;
        let FUA2_2: object = d.bodyResponse.Fua22;
        let FUA3  : Dx[]   = d.bodyResponse.Fua3;
        // let OBS: object[] = d.bodyResponse.Observacion;
       


        /***  FUA1  ***/
        for(const prop in FUA1){
          console.log(`${prop}: ${FUA1[prop]}`);
          if(FUA1[prop]!==null  && this.goFUA1.dataForm.get(prop)!==null){
            this.goFUA1.dataForm.get(prop).setValue(FUA1[prop]);
          }
        }

        const nAceptacion = (FUA1 as any)['nFuaAceptacion'];
        const sComentario = (FUA1 as any)['sFuaAceptacionComentario'];
        /*
          console.log('nFuaAceptacion           FUA1 ================>',nAceptacion)
          console.log('sFuaAceptacionComentario FUA1 ================>',sComentario)        
        */
         
        const oAprobar={ nFuaAceptacion:nAceptacion, sFuaAceptacionComentario: sComentario } ;
        for( const prop in oAprobar){
          // console.log('===>',`${prop}: ${FUA1[prop]}`);
          if(oAprobar[prop]!==null  && this.goAprobar.frmAprobacion.get(prop)!==null){
            this.goAprobar.frmAprobacion.get(prop).setValue(oAprobar[prop]);
          }
        }

        /***  Actividades Preventivas ***/
        for(const prop in FUA2_1){
          // console.log(`${prop}: ${FUA2_1[prop]}`);
          if(FUA2_1[prop]!==null){
            this.goFUA21.dataForm.get(prop).setValue(FUA2_1[prop]);
          }
        }
        
        /***  Vacunas ***/
        for(const prop in FUA2_2){
          // console.log(`${prop}: ${FUA2_2[prop]}`);
          if(FUA2_2[prop]!==null){
            this.goFUA22.dataForm.get(prop).setValue(FUA2_2[prop]);
          }
        }

        /***  FUA3  ***/
        FUA3.forEach((dx)=>{
          let dataForm = this.fb.group({
            dDiaFecha_Act: '',
            nDiaUsuario_Id: 0,
            Diagnostico_Id: 0,
            Fua_Id:0,
            sDiaDescripcionIngreso: [''],
            sDiaTipoIngreso: [''],
            sDiaCIE10Ingreso: [''],
            sDiaDescripcionSalida: [''],
            sDiaTipoSalida: [''],
            sDiaCIE10Salida: [''],
            LstDiagnostico_Medicamento: this.fb.array([]),
            LstDiagnostico_ProductoSanitario: this.fb.array([]),
            LstDiagnostico_Procedimiento: this.fb.array([]),
            LstDiagnostico_SubComponente: this.fb.array([])
          })

          
          const edit_dx = JSON.parse(JSON.stringify(dx));
          delete edit_dx.LstDiagnostico_Medicamento;
          delete edit_dx.LstDiagnostico_ProductoSanitario;
          delete edit_dx.LstDiagnostico_Procedimiento;
          delete edit_dx.LstDiagnostico_SubComponente;
          dataForm.reset(edit_dx);
          
          dx.LstDiagnostico_Medicamento.forEach((d)=>{
            (dataForm.get('LstDiagnostico_Medicamento') as UntypedFormArray).push(this.fb.group(d));
          })
          dx.LstDiagnostico_ProductoSanitario.forEach((d)=>{
            (dataForm.get('LstDiagnostico_ProductoSanitario') as UntypedFormArray).push(this.fb.group(d));
          })
          dx.LstDiagnostico_Procedimiento.forEach((d)=>{
            (dataForm.get('LstDiagnostico_Procedimiento') as UntypedFormArray).push(this.fb.group(d));
          })
          dx.LstDiagnostico_SubComponente.forEach((d)=>{
            (dataForm.get('LstDiagnostico_SubComponente') as UntypedFormArray).push(this.fb.group(d));
          })

          this.child_dx.addDx(dataForm);
        })
        

        // console.log('SETEAND OBSERVACIONES');        
        // OBS.forEach((ob)=>{
        //   this.goObservaciones.addData(this.fb.group(ob));
        // })

        // this.updFuaIdsOn2And3(this.fua_id);
      }else{
        this.router.navigate(['/auditoria']);
        // this.toastr.fail(result.Status,result.Description);
      }
    })
  }




}
