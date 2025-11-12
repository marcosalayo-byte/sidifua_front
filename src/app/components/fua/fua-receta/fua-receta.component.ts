import { Location } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import * as html2pdf from 'html2pdf.js';

import { ApiService } from '../../../services/api.service';
import { eServiceStatus } from '../../../models/api-response';
import { Router, ActivatedRoute } from '@angular/router';
import { Dx } from '../../../models/dx';

@Component({
  selector: 'app-fua-receta',
  templateUrl: './fua-receta.component.html',
  styleUrls: ['./fua-receta.component.css']
})

export class FuaRecetaComponent implements OnInit {

  private location = inject(Location);

	oDatosIpress:any;
	oFua1:any;
	oFua2:any;
	oFua3:any;
	FUA3: Dx[];
	sDiagnosticoIni:string;
	nEdad:number;
  sEdadFormateada:string;
	sFechaAtencion:string;
	sFechaVencimiento:string;

	lstDxMedicamento: any[] = [];
  listaCombinada: any[] = [];

	nCheck:number=4;
	nFua_Id: number = 0;

	pageOrientation: string = 'landscape'; // Puedes establecer "portrait" o "landscape" según tus necesidades
	elementos: string[] = [];

	oMedicamentos: any[] = [];
	oSanitarios: any[] = [];

	constructor(private api: ApiService,private router: Router,private route:ActivatedRoute) {
    }

	ngOnInit(): void {
		const Id = this.route.snapshot.paramMap.get('Fua_Id');

		this.nFua_Id=parseInt(Id);

		if(this.nFua_Id==0){
			return;
		}
		else{
			this.obtenerFua(this.nFua_Id);
		}
	}

	// Metodos
	obtenerFua(Id){
		let req = {
			"id": Id,
		};

		this.api.query('FUA/ConsultarxId',req).subscribe((d)=>{
			if(d.headerResponse.resultResponse.Status=eServiceStatus.OK){
				let lista: any = d.bodyResponse;
        console.log("Aqui se va a listar el contenido de la lista")
				console.log(lista)
				if(lista.length==0){
				}

				this.oDatosIpress=lista.DatosIpress;
				this.oFua1=lista.Fua1;
				this.oFua2=lista.Fua2;
				this.oFua3=lista.Fua3[0];
				this.FUA3= d.bodyResponse.Fua3;
				this.elementos = this.FUA3.map(item => item.sDiaCIE10Ingreso);
				this.FUA3.forEach(item => {
					this.oMedicamentos.push(...item.LstDiagnostico_Medicamento);
					this.oSanitarios.push(...item.LstDiagnostico_ProductoSanitario);
				});

        const medicamentosCombinados = this.oMedicamentos.map(med => ({
          nombre: med.sMedNombre,
          concentracion: med.sMedConcentracion,
          presentacion: med.sMedPresentacion,
          cantidad: med.nDiaMedPrescripcion,
          tipo: 'M',
        }));

        const sanitariosCombinados = this.oSanitarios.map(san => ({
          nombre: san.sProNombre,
          concentracion: san.sProConcentracion,
          presentacion: san.sProPresentacion,
          cantidad: san.nDiaProPrescripcion,
          tipo: 'I',
        }));

        this.listaCombinada = [...medicamentosCombinados, ...sanitariosCombinados];

				this.nEdad=this.ObtenerEdad(this.oFua1.dPerFechaNacimiento);
        this.sEdadFormateada = this.formatearEdad(this.oFua1.dPerFechaNacimiento);
				let sFecha = this.oFua1.dFUAFechaAtencion;
				this.sFechaAtencion = this.formatearFecha(sFecha);
				this.sFechaVencimiento = this.diaSiguiente(sFecha);
				this.sDiagnosticoIni=this.oFua3.sDiaDescripcionIngreso
				this.lstDxMedicamento=this.oFua3.LstDiagnostico_Medicamento;
			}
		},
		(e)=>{
			this.api.remLoader('buscar');
		})
	}

  ObtenerEdad(sFechaNac:string): number {
    const birthDate = new Date(sFechaNac);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();

    // Ajuste si el cumpleaños aún no ha ocurrido este año
    const birthMonth = birthDate.getMonth();
    const todayMonth = today.getMonth();
    if (todayMonth < birthMonth || (todayMonth === birthMonth && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  formatearEdad(sFechaNac: string): string {
    const fechaNac = new Date(sFechaNac);
    const hoy = new Date();
    const diferenciaEnMilisegundos = hoy.getTime() - fechaNac.getTime();
    const unAñoEnMilisegundos = 1000 * 60 * 60 * 24 * 365.25;

    // Si la edad en años es mayor o igual a 1
    if (diferenciaEnMilisegundos >= unAñoEnMilisegundos) {
      const edadEnAños = Math.floor(diferenciaEnMilisegundos / unAñoEnMilisegundos);
      return `${edadEnAños} a`;
    } else {
      // Si la edad es menor a 1 año, calcular los meses
      const edadEnMeses = (hoy.getFullYear() - fechaNac.getFullYear()) * 12 + (hoy.getMonth() - fechaNac.getMonth());
      return `${edadEnMeses} m`;
    }
  }

  formatearFecha(fechaIso: string): string {
	  const [año, mes, dia] = fechaIso.split("-");
	  return `${dia}/${mes}/${año}`;
  }

  acortarDiagnostico(aDiagnostico: string, longitudMaxima: number): string {
    if (aDiagnostico.length > longitudMaxima) {
      return aDiagnostico.substring(0, longitudMaxima) + '...';
    }
    return aDiagnostico;
  }

  diaSiguiente(fechaIso: string): string {
	const [año, mes, dia] = fechaIso.split('-').map(Number);
	const fecha = new Date(año, mes - 1, dia);

	fecha.setDate(fecha.getDate() + 1);

	const diaS = fecha.getDate().toString().padStart(2, '0');
	const mesS = (fecha.getMonth() + 1).toString().padStart(2, '0');
	const añoS = fecha.getFullYear();

	return `${diaS}/${mesS}/${añoS}`;
	}
/*IMPRESIÓN*/
  async saveRecetaPDF() {
    this.api.setLoader('pdf');
    let content: Element = document.getElementById('fua');

    let pageOrientation = this.pageOrientation;

    let options = {
      margin: 1,
      filename: `Receta_${this.nFua_Id}_${(new Date()).toISOString().replace(/^(.*)\.\d{3}Z/,'$1').replace(/[^\d]/g,'')}.pdf`,
      image: {type: 'jpeg', quality: 0.98},
      html2canvas: {
        scale: 3,
        y: 0,
        scrollY: 0,
      },
      pagebreak: { mode: ['css']},
      jsPDF: {
        orientation: pageOrientation,
        format: 'legal',
        putOnlyUsedFonts: true,
      }
    }

    html2pdf()
    .from(content)
    .set(options)
    .save();

    setTimeout(() => {
      this.api.remLoader('pdf');
    }, 2000);
  }

  imprimir() {
    window.print();
  }

  regresar(): void {
    this.location.back();
  }
}
