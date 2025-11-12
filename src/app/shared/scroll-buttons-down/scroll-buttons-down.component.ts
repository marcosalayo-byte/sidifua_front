import { Component,Input ,Inject, OnInit } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-scroll-buttons-down',
  templateUrl: './scroll-buttons-down.component.html',
  styleUrls: ['./scroll-buttons-down.component.css']
})
export class ScrollButtonsDownComponent implements OnInit {
  @Input() moveDown: string;
  constructor(@Inject(DOCUMENT) private document: Document) { }

  ngOnInit(): void {
  }
  scroll(moveDown: string) {
    if(moveDown === 'down'){
  
        const element = this.document.getElementById(moveDown);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
    }
}
}
