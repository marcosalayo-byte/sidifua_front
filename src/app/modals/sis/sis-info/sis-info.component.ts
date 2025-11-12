import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-sis-info',
  templateUrl: './sis-info.component.html',
  styleUrls: ['./sis-info.component.css']
})
export class SisInfoComponent implements OnInit {

  @Input() data: string;

  constructor(private modalRef: NgbActiveModal) { }

  ngOnInit(): void {
  }

  close(){
    this.modalRef.close();
  }
  dismiss(){
    this.modalRef.close()
  }

}
