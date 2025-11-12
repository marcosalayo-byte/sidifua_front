import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule,FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from './../../../services/api.service';
import { ToastrService } from 'ngx-toastr';
import { eServiceStatus } from './../../../models/api-response'; // Asegúrate de tener este import

// Asume que tienes una interfaz para el examen/procedimiento
export interface ExamenPrevio {
  Procedimiento_Id: number;
  sPrcCodigo: string;
  sPrcNombre: string;
  dFecha: string; // O Date
  // Añade otros campos que necesites
}

@Component({
  selector: 'app-buscar-examenes',
  templateUrl: './buscar-examenes.component.html',
  standalone: true, // ¡Importante que sea standalone!
  imports: [
    CommonModule,         // Para usar *ngIf, *ngFor, y el pipe 'date'
    ReactiveFormsModule   // Para usar [formGroup], formArrayName, etc.
  ]
})
export class BuscarExamenesComponent implements OnInit {
  @Input() personaId: number;

  examenes: ExamenPrevio[] = [];
  form: FormGroup;
  isLoading = true;

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private toastr: ToastrService
  ) {
    this.form = this.fb.group({
      examenes: this.fb.array([])
    });
  }

  ngOnInit(): void {
    if (!this.personaId) {
      this.toastr.error('No se proporcionó un ID de paciente.');
      this.isLoading = false;
      return;
    }

    // 1. Definimos el path y el body por separado.
    const path = 'Examen/ExamenesPorPersona';
    const body = { Persona_Id: this.personaId };

    // 2. Llamamos a api.query() con sus dos argumentos obligatorios.
    this.api.query(path, body).subscribe({
      next: (res) => {
        if (res.headerResponse.resultResponse.Status === eServiceStatus.OK && res.bodyResponse) {
          this.examenes = res.bodyResponse;
          this.examenes.forEach(examen => this.addExamenToForm(examen));
        }
        this.isLoading = false;
        console.log('Respuesta de la API:', res);
      },

      error: (err) => {
        if (err.status !== 404) {
          this.toastr.error('Error al cargar los exámenes.');
        }
        this.isLoading = false;
      }
    });
  }

  get examenesArray() {
    return this.form.get('examenes') as FormArray;
  }

  private addExamenToForm(examen: ExamenPrevio): void {
    const examenGroup = this.fb.group({
      ...examen,
      seleccionado: [false]
    });
    this.examenesArray.push(examenGroup);
  }

  aceptar(): void {
    const seleccionados = this.examenesArray.value.filter(examen => examen.seleccionado);
    this.activeModal.close(seleccionados);
  }

  dismiss(): void {
    this.activeModal.dismiss();
  }
}
