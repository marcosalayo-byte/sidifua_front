import { Component,HostListener ,OnInit } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    // this.adjustFooterPosition();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.adjustFooterPosition();
  }

  @HostListener('window:scroll', ['$event'])
  onScroll(event: Event) {
    this.adjustFooterPosition();
  }

  private adjustFooterPosition() {
    const footer = document.querySelector('.seccion-oscura') as HTMLElement;
    const content = document.body;

    const contentHeight = content.offsetHeight;
    const windowHeight = window.innerHeight;

    if (contentHeight < windowHeight) {
      footer.style.position = 'fixed';
      footer.style.bottom = '0';
    } else {
      footer.style.position = 'relative';
    }
  }


}
