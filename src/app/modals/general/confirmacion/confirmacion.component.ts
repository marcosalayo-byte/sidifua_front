import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirmacion',
  templateUrl: './confirmacion.component.html',
  styleUrls: ['./confirmacion.component.css']
})
export class ConfirmacionComponent implements OnInit {

  constructor(private modalRef: NgbActiveModal) { }

  @Input() description: string = '';

  ngOnInit(): void {
  }

  close(){
    this.modalRef.close(true);
  }
  dismiss(){
    this.modalRef.close(false)
  }

}
