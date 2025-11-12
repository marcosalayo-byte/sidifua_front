import { Component, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl } from '@angular/forms';
import { eModulo } from './../../../models/user-dto';
import { UserService } from './../../../services/user.service';
import { ValidatorToolsService } from './../../../services/validator-tools.service';

@Component({
  selector: 'app-vacunas',
  templateUrl: './vacunas.component.html',
  styleUrls: ['./vacunas.component.css']
})
export class VacunasComponent implements OnInit {
  dataForm: UntypedFormGroup;
  
  //para visualizar vacunas
  view_Vac = new UntypedFormControl(false);

  constructor(
    private fb: UntypedFormBuilder,
    private usersrv: UserService,
    private vt: ValidatorToolsService
    ) { }
  
  get f(){ return this.dataForm.controls; }

  ngOnInit(): void {
    this.dataForm = this.fb.group({

      //control
      nFuaUsuario_Id: [this.usersrv.getUserId()],
      //FUA
      Fua_Id: [null, Validators.required],

      //NRO VACUNAS
      sFuaAntiamarilica: [''],
      sFuaAntineumoc: [''],
      sFuaAsa: [''],
      sFuaBcg: [''],

      sFuaHvb: [''],
      sFuaInfluenza: [''],
      sFuaIpv: [''],
	  nFuaIpvR: [false],
      sFuaParotid: [''],

      sFuaPentaval: [''],
      sFuaRotavirus: [''],
      sFuaRubeola: [''],
      sFuaSr: [''],
      
      sFuaAntitetanica: [''],
      nFuaAntitetanicaR: [false],
      sFuaApo: [''],
      nFuaApoR: [false],
      sFuaDPT: [''],
      nFuaDPTR: [false],
      sFuaDTAdulto: [''],
      nFuaDTAdultoR: [false],
      sFuaSPR: [''],
      nFuaSPRR: [false],
      
      // nFuaCompletas: [1],
      nFuaCompletas: [0],
      sFuaVPH: [''],
      sFuaOtrasVacunas: [''],

      nFuaGrupoRiesgo: [0]
    });
    this.setDefaults();
  }

  setDefaults(){
    //FORZANDO TIPO DE DATO
    this.vt.subsForceAlfanumericWithSpaces([
      this.get('sFuaAntiamarilica'),
      this.get('sFuaAntineumoc'),
      this.get('sFuaAsa'),
      this.get('sFuaBcg'),
      this.get('sFuaHvb'),
      this.get('sFuaInfluenza'),
      this.get('sFuaIpv'),	  
      this.get('sFuaParotid'),
      this.get('sFuaPentaval'),
      this.get('sFuaRotavirus'),
      this.get('sFuaRubeola'),
      this.get('sFuaSr'),
      this.get('sFuaAntitetanica'),
      this.get('sFuaApo'),
      this.get('sFuaDPT'),
      this.get('sFuaDTAdulto'),
      this.get('sFuaSPR'),
      this.get('sFuaVPH'),
      this.get('sFuaOtrasVacunas')
    ]);

    if(!this.perVacunas()){
      this.dataForm.disable();
    }
  }

  private get(control: string): AbstractControl{
    return this.dataForm.get(control);
  }

  perVacunas(): boolean{
    return this.usersrv.hasPermission(eModulo.VACUNAS);
  }
  
  verVac(): boolean{
	  return this.view_Vac.value;
  }

}
