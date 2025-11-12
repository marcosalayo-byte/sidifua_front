import { Component, Input ,Inject ,OnInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';


@Component({
  selector: 'app-scroll-buttons',
  templateUrl: './scroll-buttons.component.html',
  styleUrls: ['./scroll-buttons.component.css']
})
export class ScrollButtonsComponent implements OnInit {

  @Input() target: string;

  constructor(@Inject(DOCUMENT) private document: Document) { }

  ngOnInit(): void {
  }

  // scroll(target: string) {
  //   const element = this.document.getElementById(target);
  //   if (element) {
  //     element.scrollIntoView({ behavior: 'smooth' });
  //   }
  // }
scroll(target: string) {
  if(target === 'up'){

      const element = this.document.getElementById(target);
      if (element) {
        // element.scrollIntoView({ behavior: 'smooth' });
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
  }
    // else if(target === 'down'){
    //   const element = this.document.getElementById(target);
    //   if (element) {
    //     element.scrollIntoView({ behavior: 'smooth', block: 'end' });
    //   }
    // }
}


  // scrollUp(target: string, tipo: string) {
  //   if (tipo === 'up') {
  //     const element = this.document.getElementById(target);
  //     if (element) {
  //       // Desplázate hacia arriba con un comportamiento suave (smooth scroll)
  //       element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  //     }
  //   }
  // }

  // scrollDown(target: string, tipo: string) {
  //   if (tipo === 'up') {

  //     const element = this.document.getElementById(target);
  //     if (element) {
  //       // Desplázate hacia abajo con un comportamiento suave (smooth scroll)
  //       element.scrollIntoView({ behavior: 'smooth', block: 'end' });
  //     }
  //   }
  // }
  // scrollUp(target: string) {
  //   const element = this.document.getElementById(target);
  //   if (element) {
  //     element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  //   }
  // }

  // scrollDown(target: string) {
  //   const element = this.document.getElementById(target);
  //   if (element) {
  //     element.scrollIntoView({ behavior: 'smooth', block: 'end' });
  //   }
  // }

}
