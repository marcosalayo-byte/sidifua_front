import { Component,Input ,Inject, OnInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-scroll-buttons-up',
  templateUrl: './scroll-buttons-up.component.html',
  styleUrls: ['./scroll-buttons-up.component.css']
})
export class ScrollButtonsUpComponent implements OnInit {

  @Input() moveUp: string;

  constructor(@Inject(DOCUMENT) private document: Document) { }

  ngOnInit(): void {
  }

  scroll(moveUp: string) {
      if(moveUp === 'up'){
    
          const element = this.document.getElementById(moveUp);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
      }
  }

}
